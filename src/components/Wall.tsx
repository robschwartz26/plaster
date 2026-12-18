import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, useLocation } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { FilterBar } from './FilterBar'
import { isHolidayEvent } from '@/lib/holiday'
import { PosterGrid } from './PosterGrid'
import { DateRangeSheet } from './DateRangeSheet'
import { CalendarIcon } from './icons/CalendarIcon'
import { startOfDay, formatRange } from '@/lib/dateRange'
import { PlasterHeader, headerIconBtn } from './PlasterHeader'
import { PreferencesPanel } from './PreferencesPanel'

import { matchesFilter } from './PosterCard'
import { todayLocalDate } from '@/lib/dates'
import { useWallPrefs } from '@/lib/wallPrefs'
import { supabase } from '@/lib/supabase'
import { dbEventToWallEvent, type WallEventRow } from '@/lib/adapters'
import { type WallEvent } from '@/types/event'
import { discsFor, queryFor, isEventShaped } from '@/lib/searchQuery'
import { useAuth } from '@/contexts/AuthContext'
import { useGuestGate } from '@/components/GuestGate'
import { CommunityWall } from '@/components/CommunityWall'

const WALL_CACHE_KEY = 'wall-cache-v3' // v3: status-filtered — flush cached admin walls holding pending events
const WALL_CACHE_TTL = 24 * 60 * 60 * 1000
// The wall's date-picking accent: the same orange a Trivia event wears
// (categories.ts Trivia color2), so a chosen date reads as Plaster's own
// colour rather than a second accent invented for one control.
const PICK_ORANGE = '#fb923c'

const WALL_PAGE = 300 // events per fetch window (initial + each load-more page)
// Slim select — ONLY the columns dbEventToWallEvent reads for wall rendering
// (description and other long-text excluded; the 1-col info panel lazy-fetches
// detail). Shared verbatim by the initial fetch and loadMore.
const EVENT_SELECT = 'id, title, venue_id, starts_at, category, poster_url, fill_frame, focal_x, focal_y, poster_offset_x, poster_offset_y, view_count, like_count, sold_out, sold_out_report_count, cancelled, show_times, trending_score, recurrence_group_id, artist_name, title_kind, lineup, is_holiday, time_tbd, venues(name)'

// Wrap a filter-chip change in a View Transition so surviving posters glide to
// their new grid slots while removed ones fade. flushSync forces React to commit
// synchronously inside the transition callback so the API captures the new layout.
// Falls back to an instant update under reduced-motion or on browsers without the
// API (older iOS Safari). Search is deliberately NOT animated — it fires per
// keystroke, so animating it would make the wall churn mid-word. Never wrap data
// refreshes.
function withWallTransition(update: () => void) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const d = document as any
  if (reduce || typeof d.startViewTransition !== 'function') { update(); return }
  d.startViewTransition(() => { flushSync(update) })
}

export function Wall() {
  const today = todayLocalDate()
  const [activeFilter, setActiveFilter] = useState('All')
  const [activePosterCategory, setActivePosterCategory] = useState<string | null>(null)
  const [_activeDay, setActiveDay] = useState(today)
  const [events, setEvents] = useState<WallEvent[]>([])
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set())

  const [isAdminMode, setIsAdminMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const wallPrefs = useWallPrefs()

  // The holiday chip only exists while the wall holds holiday events — it
  // arrives with the season and leaves with it, no calendar logic in the UI.
  const hasHoliday = useMemo(() => events.some(isHolidayEvent), [events])
  // ── Search runs in Postgres, not on the device ──────────────────────────
  //
  // It used to filter `events` in memory, which forced the wall to first drain
  // every page onto the phone so that matching was complete -- ~1,815 events,
  // six fetches, and the mount storm that made clearing a search stutter.
  //
  // And it still searched badly, because the client only ever holds title,
  // venue and category. `description` is deliberately not fetched (see
  // EVENT_SELECT) -- but the genre lives in the description, since titles are
  // artist names. Measured against production:
  //
  //       query      before    after
  //       ballet        14       20
  //       jazz           9       52
  //       drag          10       43
  //       karaoke       41       77
  //
  // "jazz" showed 9 of 52 shows. Not a ranking problem: the other 43 were
  // never on the device to match against.
  //
  // search_events() (migrations 146-150) does it where the data is, bounded to
  // `starts_at >= now() - 6h` so a past show can never surface, with a
  // single-word typo fallback that only fires when the exact pass found
  // nothing. It returns ids; the rows are then fetched with this file's own
  // EVENT_SELECT so there is one definition of a wall event's shape.
  const [searchResults, setSearchResults] = useState<WallEvent[] | null>(null)
  // Declared here, not beside their effect below: visibleEvents reads these
  // and would hit the temporal dead zone otherwise.
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date } | null>(null)
  const [rangeOpen, setRangeOpen] = useState(false)
  const [rangeResults, setRangeResults] = useState<WallEvent[] | null>(null)


  // Recent queries, kept for the session. Typing is not monotonic -- people
  // overshoot and backspace, or clear and retype the same word a minute later
  // -- and every one of those was a fresh round trip. Re-showing a result you
  // have already seen should be instant, not 400ms.
  //
  // Bounded, because this holds whole event rows: the wall's own catalog is
  // ~1,815 events and the point of this change set is to stop keeping all of
  // them mounted. Twenty queries is far more than anyone backspaces through.
  const searchCache = useRef<Map<string, WallEvent[]>>(new Map())

  useEffect(() => {
    const q = searchQuery.trim()
    if (q.length < 2) { setSearchResults(null); return }
    const hit = searchCache.current.get(q.toLowerCase())
    if (hit) { setSearchResults(hit); return }
    let cancelled = false
    // Debounced: a keystroke is not a query. Without this, "karaoke" would
    // fire seven round trips and paint six wrong walls on the way.
    const t = setTimeout(async () => {
      try {
        const { data: hits, error } = await supabase.rpc('search_events', { q })
        if (cancelled) return
        if (error || !hits?.length) { setSearchResults([]); return }
        const { data: rows } = await supabase
          .from('events').select(EVENT_SELECT)
          // search_events() runs as the caller, so for an admin or ingester it
          // also returns events still pending review. RLS lets them see those;
          // the wall must not show them -- same rule as fetchEvents.
          .eq('status', 'published')
          .in('id', hits.map((h: { id: string }) => h.id))
          .order('starts_at', { ascending: true })
        if (cancelled) return
        const mapped = (rows ?? []).map(dbEventToWallEvent)
        if (searchCache.current.size >= 20) {
          searchCache.current.delete(searchCache.current.keys().next().value as string)
        }
        searchCache.current.set(q.toLowerCase(), mapped)
        setSearchResults(mapped)
      } catch {
        if (!cancelled) setSearchResults([])
      }
    }, 250)
    return () => { cancelled = true; clearTimeout(t) }
  }, [searchQuery])

  // While a search is live the wall shows its results; otherwise the loaded
  // catalog. Category chips and hidden categories still apply either way --
  // searching inside a filter should narrow, not escape it.
  //
  // Note what is NOT here: the in-memory matcher. It used to run during the
  // debounce, over the one page already loaded, which made a cold search flash
  // through a third state on its way to the answer. Measured typing "drag":
  //
  //     1,194 nodes (wall)  ->  299 (in-memory guess)  ->  535 (real results)
  //
  // That middle frame is a nearly empty wall, and it is wrong as well as ugly
  // -- it is the old title-only matcher over a sixth of the catalog. Leaving
  // the wall alone until the real results land gives one clean transition.
  // Deep link (a tap on a trending tile, a map pin, a notification...).
  // Declared before visibleEvents, which reads it.
  const location = useLocation()
  const openEventId = (location.state as { openEventId?: string } | null)?.openEventId ?? null
  // The poster someone was sent to stays on the wall even if its category is
  // hidden in Settings -- otherwise the link has nothing to land on. Kept after
  // the link itself is consumed, so the poster does not vanish from under the
  // 1-col view the moment it opens. (Adjusting state during render is React's
  // documented pattern for deriving from a changing prop.)
  const [pinnedId, setPinnedId] = useState<string | null>(null)
  if (openEventId && openEventId !== pinnedId) setPinnedId(openEventId)
  const visibleEvents = useMemo(
    () => (searchResults ?? rangeResults ?? events).filter(e =>
      // The pin overrides ONLY the hidden-categories setting. It once bypassed
      // the chip too, which put a linked poster under every chip afterwards.
      (e.id === pinnedId || !(e.category && wallPrefs.hiddenCats.includes(e.category))) &&
      matchesFilter(e, activeFilter, likedIds.has(e.id))),
    [events, searchResults, rangeResults, activeFilter, likedIds, wallPrefs.hiddenCats, pinnedId],
  )
  // Every loaded event goes to the grid; PosterGrid mounts only a window of
  // them around the viewport (see its "Mount window"). This used to be a cap
  // here that only ever grew downward -- so reaching a show far out mounted
  // everything above it, and a cleared search remounted the whole drain.

  // ── Looking ahead: a chosen day, or stretch of days ─────────────────────
  //
  // This CANNOT filter what is already loaded. The wall pages chronologically
  // (WALL_PAGE at a time from now-6h), so a range three weeks out may sit
  // entirely past the loaded page -- the same trap that made map deep links
  // silently do nothing (2f2e09c). Filtering in memory would show an empty
  // wall for a week that is actually full. So it asks Postgres directly, the
  // way search does, and the answer is complete regardless of scroll depth.
  useEffect(() => {
    if (!dateRange) { setRangeResults(null); return }
    let cancelled = false
    ;(async () => {
      // Never reach back past the wall's own cutoff: picking today should not
      // surface shows that ended this afternoon.
      const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000)
      const fromTs = new Date(Math.max(startOfDay(dateRange.from).getTime(), cutoff.getTime()))
      const toTs = new Date(dateRange.to); toTs.setHours(23, 59, 59, 999)
      // Paged, not a single .limit(). A 30-day window is genuinely large --
      // measured at 622 events on 2026-12-13, against a WALL_PAGE of 300 --
      // so one capped request would quietly return half the shows and leave
      // the person planning around a wall that looks complete. Mounting is
      // not a worry: PosterGrid only mounts a window of them.
      const PAGE = 500
      const CEILING = 4000           // 30 days could not plausibly exceed this
      const rows: WallEventRow[] = []
      for (let offset = 0; offset < CEILING; offset += PAGE) {
        const { data, error } = await supabase
          .from('events').select(EVENT_SELECT)
          .eq('status', 'published') // pending is visible to admins via RLS; never on the wall
          .gte('starts_at', fromTs.toISOString())
          .lte('starts_at', toTs.toISOString())
          .order('starts_at', { ascending: true })
          .order('id', { ascending: true })
          .range(offset, offset + PAGE - 1)
        if (cancelled) return
        if (error || !data) break
        rows.push(...data)
        if (data.length < PAGE) break
      }
      if (cancelled) return
      setRangeResults(rows.map(dbEventToWallEvent))
    })()
    return () => { cancelled = true }
  }, [dateRange])

  const [searchOpen, setSearchOpen] = useState(false)
  const [communityOpen, setCommunityOpen] = useState(false)
  const [prefsOpen, setPrefsOpen] = useState(false)
  // Tracks previous poster URLs per event for undo after crop save (session-only, clears on reload)
  const [prevUrlMap, setPrevUrlMap] = useState<Record<string, string>>({})

  const { user, isAdmin, profile } = useAuth()
  const { requireAuth } = useGuestGate()
  // The calendar sits at the right of the DATE bar, not up in the header.
  // Rob's call, and the better one: the bar already says which day you are
  // looking at, so the control that changes it belongs in the same line of
  // sight rather than three rows above among the unrelated tools.
  const calendarButton = (
    <button
      onClick={() => setRangeOpen(v => !v)}
      aria-label={dateRange ? `Dates: ${formatRange(dateRange.from, dateRange.to)}` : 'Pick dates'}
      style={{
        display: 'grid', placeItems: 'center',
        width: 30, height: 30, padding: 0,
        background: 'none', border: 'none', cursor: 'pointer',
        color: dateRange ? PICK_ORANGE : 'var(--fg-40)',
      }}
    >
      <CalendarIcon size={19} />
    </button>
  )

  const navigate = useNavigate()
  const openCommunity = (location.state as { openCommunity?: boolean } | null)?.openCommunity ?? false

  // Deep-link from a lost-pet notification → open the neighborhood wall.
  useEffect(() => {
    if (openCommunity && profile?.home_neighborhood && profile?.home_sextant) setCommunityOpen(true)
  }, [openCommunity, profile?.home_neighborhood, profile?.home_sextant])

  // Windowed infinite loading: compound keyset cursor (starts_at, id) so pages
  // append. A plain starts_at cursor with .gt skipped every event sharing the
  // boundary timestamp — many shows sit at exactly 20:00:00 the same night.
  const cursorRef = useRef<{ ts: string; id: string } | null>(null)
  const hasMoreRef = useRef(true)
  // hasMoreRef is a ref, so it cannot drive render. This mirrors it for the
  // one thing the viewer must be told: a search is not final yet.
  const [hasMore, setHasMore] = useState(true)
  const isLoadingMoreRef = useRef(false)
  // In-flight like toggles, to reject concurrent double-taps per event.
  const likeInFlightRef = useRef<Set<string>>(new Set())

  const fetchEvents = useCallback(async () => {
    // Show events from up to 6 hours ago so late-night shows
    // that started before midnight don't vanish off the wall.
    const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()

    const { data } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .eq('status', 'published') // RLS hides pending from the public, but admins/creators see their own — filter explicitly
      .gte('starts_at', cutoff)
      .order('starts_at', { ascending: true })
      .order('id', { ascending: true })
      .limit(WALL_PAGE)

    const batch = data ?? []
    setEvents(batch.map(dbEventToWallEvent))
    const last = batch[batch.length - 1]
    cursorRef.current = last ? { ts: last.starts_at, id: last.id } : null
    hasMoreRef.current = batch.length === WALL_PAGE
    setHasMore(hasMoreRef.current)

    try {
      // Cache only the first window — appended pages are session-only.
      localStorage.setItem(WALL_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), events: batch.slice(0, WALL_PAGE) }))
    } catch { /* quota failure must never break the wall */ }
  }, [])

  // Append the next window when the grid nears the bottom. Guarded against
  // double-fires and a no-op once the DB is exhausted; dedupes by id on append.
  const loadMore = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMoreRef.current || cursorRef.current == null) return
    isLoadingMoreRef.current = true
    try {
      const { ts, id } = cursorRef.current
      const { data } = await supabase
        .from('events')
        .select(EVENT_SELECT)
        .eq('status', 'published')
        // (starts_at > ts) OR (starts_at = ts AND id > id) — quoted values so the
        // timestamp's '+' and ':' don't get mangled inside the or() filter.
        .or(`starts_at.gt."${ts}",and(starts_at.eq."${ts}",id.gt."${id}")`)
        .order('starts_at', { ascending: true })
        .order('id', { ascending: true })
        .limit(WALL_PAGE)

      const batch = data ?? []
      if (batch.length) {
        const mapped = batch.map(dbEventToWallEvent)
        setEvents(prev => {
          const seen = new Set(prev.map(e => e.id))
          const fresh = mapped.filter(e => !seen.has(e.id))
          return fresh.length ? [...prev, ...fresh] : prev
        })
        const last = batch[batch.length - 1]
        cursorRef.current = { ts: last.starts_at, id: last.id }
      }
      hasMoreRef.current = batch.length === WALL_PAGE
    setHasMore(hasMoreRef.current)
    } finally {
      isLoadingMoreRef.current = false
    }
  }, [])

  // Near the bottom of what is loaded -> fetch the next page.
  const handleNearEnd = loadMore

  // Load straight through to a linked event, in as few requests as possible,
  // rather than paging 300 at a time and waiting a round trip between pages.
  // (PostgREST caps a response at 1,000 rows, so a show 1,500 out is two
  // requests.) The grid only mounts the posters around the target, so loading
  // everything before it costs data -- ~0.6s for 1,200 events -- not mounting.
  // Marks the link gone if the event is not on the wall (ended, unpublished).
  const [openGone, setOpenGone] = useState<string | null>(null)
  const loadThrough = useCallback(async (id: string) => {
    if (isLoadingMoreRef.current || cursorRef.current == null) return
    isLoadingMoreRef.current = true
    try {
      const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
      const { data: target } = await supabase
        .from('events').select('starts_at')
        .eq('id', id).eq('status', 'published').gte('starts_at', cutoff)
        .maybeSingle()
      if (!target) { setOpenGone(id); return }
      let found = false
      while (cursorRef.current && cursorRef.current.ts <= target.starts_at) {
        const { ts, id: lastId }: { ts: string; id: string } = cursorRef.current
        const res = await supabase
          .from('events')
          .select(EVENT_SELECT)
          .eq('status', 'published')
          .or(`starts_at.gt."${ts}",and(starts_at.eq."${ts}",id.gt."${lastId}")`)
          .lte('starts_at', target.starts_at)
          .order('starts_at', { ascending: true })
          .order('id', { ascending: true })
          .limit(1000)
        const batch = (res.data ?? []) as WallEventRow[]
        if (batch.length) {
          const mapped = batch.map(dbEventToWallEvent)
          if (mapped.some(e => e.id === id)) found = true
          setEvents(prev => {
            const seen = new Set(prev.map(e => e.id))
            const fresh = mapped.filter(e => !seen.has(e.id))
            return fresh.length ? [...prev, ...fresh] : prev
          })
          const last: WallEventRow = batch[batch.length - 1]
          cursorRef.current = { ts: last.starts_at, id: last.id }
        }
        if (batch.length < 1000) break
      }
      if (!found) setOpenGone(id)
    } finally {
      isLoadingMoreRef.current = false
    }
  }, [])

  // A deep link (map panel, profile, trending strip, notification) names an
  // event by id. A fresh session holds one page, so a show further out than
  // that is not loaded yet: load through to it. Re-runs as `events` grows, so
  // a load that was blocked by one already in flight is retried.
  useEffect(() => {
    if (!openEventId || openGone === openEventId) return
    if (events.some(e => e.id === openEventId)) return
    loadThrough(openEventId)
  }, [openEventId, events, openGone, loadThrough])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WALL_CACHE_KEY)
      if (raw) {
        const { savedAt, events: cachedData } = JSON.parse(raw) as { savedAt: number; events: WallEventRow[] }
        if (Date.now() - savedAt < WALL_CACHE_TTL) {
          const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
          setEvents(cachedData.filter(e => e.starts_at >= cutoff).map(dbEventToWallEvent))
        }
      }
    } catch { /* corrupt or missing cache — first load proceeds normally */ }
    fetchEvents()
  }, [fetchEvents])

  // Fetch liked event IDs for the current user
  useEffect(() => {
    if (!user) { setLikedIds(new Set()); return }
    supabase
      .from('event_likes')
      .select('event_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        setLikedIds(new Set((data ?? []).map((r: { event_id: string }) => r.event_id)))
      })
  }, [user?.id])

  // When deep-linking to an event (LINE UP trending tap, location.state), reset filters
  // so the target event is always visible in the filtered grid.
  // PosterGrid treats a link to a poster it has not mounted as a show that has
  // aged off, and drops it. Handing it the link on the first render -- with
  // only the first page loaded -- dropped every far-out trending show (a Dec 31
  // NYE party, tapped mid-December) before the paging effect above could reach
  // it; the second tap then worked because the pages were loaded by then.
  // So the grid gets the link once the poster is loaded, or once it is known
  // to be gone (then the grid's own fallback clears it).
  const openTargetLoaded = !!openEventId && visibleEvents.some(e => e.id === openEventId)
  const openEventLanding = openEventId && (openTargetLoaded || openGone === openEventId || !hasMore) ? openEventId : null

  useEffect(() => {
    if (!openEventId) return
    setActiveFilter('All')
    setSearchQuery('')
    setDateRange(null)
  }, [openEventId]) // eslint-disable-line react-hooks/exhaustive-deps

  // If the active filter chip gets hidden in Settings, fall back to All —
  // otherwise the wall would sit on an empty, unreachable filter.
  useEffect(() => {
    if (activeFilter !== 'All' && activeFilter !== '♥' && wallPrefs.hiddenCats.includes(activeFilter)) {
      setActiveFilter('All')
    }
  }, [wallPrefs.hiddenCats]) // eslint-disable-line react-hooks/exhaustive-deps

  // Keep loading while an active filter leaves too few matches to fill the
  // screen — otherwise the list is too short to scroll, onNearEnd never fires,
  // and matching events beyond page 1 are unreachable (the wall would claim the
  // city has 2 film shows). Re-runs as `events` grows; loadMore self-stops when
  // the DB is exhausted (hasMoreRef=false).
  //
  // A search drains every page, not just enough to fill the screen. Search runs
  // over the events in memory, so with 300 loaded out of ~1,800 it answered from
  // a sixth of the wall: "ballet" found 2, then more appeared as later pages
  // arrived, which reads as the search changing its mind. Draining costs about
  // six fetches once per session — afterwards every event is in memory and all
  // searching is instant and complete.
  useEffect(() => {
    // No longer drains on search -- search_events() covers the whole catalog
    // server-side, so there is nothing to pull onto the device for it.
    if (searchQuery.trim().length === 0 && visibleEvents.length < 24
        && hasMoreRef.current && !isLoadingMoreRef.current) {
      loadMore()
    }
  }, [visibleEvents.length, activeFilter, searchQuery, events.length]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleLike(eventId: string) {
    // Guest mode: hearts look live but gate on tap (Apple 5.1.1(v))
    if (!requireAuth('♥ Sign up to save shows you love')) return
    if (!user) return
    // Guard concurrent toggles of the same event — a rapid double-tap otherwise
    // fires two writes that both read stale `likedIds` and both commit the
    // counter RPC, permanently drifting like_count.
    if (likeInFlightRef.current.has(eventId)) return
    likeInFlightRef.current.add(eventId)

    const wasLiked = likedIds.has(eventId)
    // Optimistic UI
    setLikedIds((prev) => { const next = new Set(prev); wasLiked ? next.delete(eventId) : next.add(eventId); return next })
    setEvents((prev) => prev.map((e) => e.id === eventId
      ? { ...e, like_count: wasLiked ? Math.max(0, e.like_count - 1) : e.like_count + 1 } : e))

    try {
      if (wasLiked) {
        // Only decrement if a row was actually removed (idempotent under retries)
        const { data: del } = await supabase.from('event_likes')
          .delete().eq('event_id', eventId).eq('user_id', user.id).select('event_id')
        if (del && del.length > 0) await supabase.rpc('add_like_count', { p_event_id: eventId, delta: -1 })
      } else {
        // Only increment if the insert actually created a row (PK conflict = no-op)
        const { data: ins, error } = await supabase.from('event_likes')
          .insert({ event_id: eventId, user_id: user.id }).select('event_id')
        if (!error && ins && ins.length > 0) await supabase.rpc('add_like_count', { p_event_id: eventId, delta: 1 })
      }
    } catch {
      // Roll back optimistic UI on hard failure
      setLikedIds((prev) => { const next = new Set(prev); wasLiked ? next.add(eventId) : next.delete(eventId); return next })
      setEvents((prev) => prev.map((e) => e.id === eventId
        ? { ...e, like_count: wasLiked ? e.like_count + 1 : Math.max(0, e.like_count - 1) } : e))
    } finally {
      likeInFlightRef.current.delete(eventId)
    }
  }

  function handleVenueTap(venueId: string) {
    // Guest mode: venue PAGES are account profiles (follow, socials, banner) —
    // members-only. The venue's name/address stay visible on the event info
    // panel, so general content remains browsable (Apple 5.1.1(v)).
    if (!requireAuth('Sign up to follow venues and see their pages')) return
    navigate(`/venue/${venueId}`)
  }

  async function handleUndoCrop(eventId: string) {
    const previousUrl = prevUrlMap[eventId]
    if (!previousUrl) return
    await supabase.from('events').update({ poster_url: previousUrl }).eq('id', eventId)
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, poster_url: previousUrl } : e))
    setPrevUrlMap(prev => { const next = { ...prev }; delete next[eventId]; return next })
    fetchEvents()
  }

  function handleConfirmCrop(eventId: string) {
    setPrevUrlMap(prev => { const next = { ...prev }; delete next[eventId]; return next })
  }

  // Mouse/trackpad navigation, for the Staff preview only. The Live app tab
  // embeds this same Wall in an iframe at /?desktopnav=1; on a phone, and on
  // plasterthewall.com, the param is absent and nothing here changes. Scoped
  // this way deliberately — a desktop gesture layer on by default would be a
  // change to the real app, and the wall's gestures are touch-shaped on purpose.
  const desktopNav = typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).has('desktopnav')

  return (
    <>
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: 'var(--bg)' }}
    >
      <PlasterHeader
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isAdmin && (
              <button
                onClick={() => setIsAdminMode(v => !v)}
                style={{
                  padding: '3px 10px',
                  background: isAdminMode ? 'rgba(168,85,247,0.18)' : 'transparent',
                  border: `1px solid ${isAdminMode ? 'rgba(168,85,247,0.55)' : 'var(--fg-18)'}`,
                  borderRadius: 4,
                  color: isAdminMode ? '#c084fc' : 'var(--fg-55)',
                  fontFamily: '"Space Grotesk", sans-serif',
                  fontSize: 11, fontWeight: 600, letterSpacing: '0.04em',
                  cursor: 'pointer',
                }}
              >
                {isAdminMode ? 'Done' : 'Edit'}
              </button>
            )}
            <button
              style={{
                ...headerIconBtn(),
                background: searchOpen ? 'var(--fg-08)' : 'transparent',
              }}
              onClick={() => setSearchOpen(v => !v)}
              aria-label={searchOpen ? 'Close search' : 'Open search'}
            >
              <Search size={16} />
            </button>
            <button
              style={{
                ...headerIconBtn(),
                background: prefsOpen ? 'var(--fg-08)' : 'transparent',
              }}
              onClick={() => setPrefsOpen(v => !v)}
              aria-label="Preferences"
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>
        }
      />

      {searchOpen && (
        <div style={{
          flexShrink: 0,
          padding: '8px 16px 4px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          borderBottom: '1px solid var(--fg-08)',
          background: 'var(--bg)',
        }}>
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search shows, artists, venues…"
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 6,
              border: '1px solid var(--fg-15)',
              background: 'var(--fg-08)',
              color: 'var(--fg)',
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: 14,
              outline: 'none',
            }}
          />
          {searchQuery.trim() && hasMore && (
            <span style={{
              fontFamily: 'Space Grotesk, sans-serif', fontSize: 11,
              color: 'var(--fg-40)', whiteSpace: 'nowrap',
            }}>
              still looking…
            </span>
          )}
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--fg-55)',
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: 13,
                padding: '4px 8px',
              }}
            >
              Clear
            </button>
          )}
        </div>
      )}

      <FilterBar
        active={activeFilter}
        onChange={(f) => withWallTransition(() => setActiveFilter(f))}
        activePosterCategory={activePosterCategory ?? undefined}
        neighborhood={profile?.home_neighborhood ?? null}
        onOpenNeighborhood={(profile?.home_neighborhood && profile?.home_sextant) ? () => setCommunityOpen(true) : undefined}
        hiddenCats={wallPrefs.hiddenCats}
        large={wallPrefs.chipSize === 'large'}
        showHoliday={hasHoliday}
      />

      {rangeOpen && (
        <DateRangeSheet
          initial={dateRange}
          onApply={r => setDateRange(r)}
          onClose={() => setRangeOpen(false)}
        />
      )}

      {/* While a range is on, say so and offer the way out. Without this the
          wall is simply shorter than expected with nothing explaining why --
          the same silent-wrongness we spent tonight hunting. */}
      {dateRange && (
        <div style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 10, padding: '7px 14px',
        }}>
          <span style={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 14, letterSpacing: '0.08em', color: 'var(--fg)' }}>
            {formatRange(dateRange.from, dateRange.to)}
            <span style={{ color: 'var(--fg-40)', marginLeft: 8 }}>
              {rangeResults === null ? '…' : `${rangeResults.length} ${rangeResults.length === 1 ? 'show' : 'shows'}`}
            </span>
          </span>
          <button
            onClick={() => setDateRange(null)}
            style={{ background: 'none', border: 'none', padding: '2px 4px', cursor: 'pointer', color: 'var(--fg-55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12 }}
          >
            Clear
          </button>
        </div>
      )}

      {import.meta.env.DEV && (
        <button
          onClick={() => {
            const f = new Date(); f.setDate(f.getDate() + 3)
            const t = new Date(); t.setDate(t.getDate() + 10)
            setDateRange({ from: startOfDay(f), to: startOfDay(t) })
          }}
          style={{
            position: 'fixed', left: 8, bottom: 96, zIndex: 50,
            padding: '4px 8px', border: '1px dashed var(--fg-30)', background: 'var(--bg)',
            color: 'var(--fg-55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer',
          }}
        >
          DEV: +3→+10 days
        </button>
      )}

      {/* Back-to-top appears by date (a week+ out), including right after a
          deep link lands. This jumps two weeks out the way a trending tap does,
          through the same openEventId path, so both halves are exercised. */}
      {import.meta.env.DEV && (
        <button
          onClick={async () => {
            const d = new Date(); d.setDate(d.getDate() + 14)
            const { data } = await supabase
              .from('events').select('id')
              .eq('status', 'published').gte('starts_at', startOfDay(d).toISOString())
              .order('starts_at', { ascending: true }).limit(1).maybeSingle()
            if (data) navigate('/', { state: { openEventId: data.id } })
          }}
          style={{
            position: 'fixed', left: 8, bottom: 152, zIndex: 50,
            padding: '4px 8px', border: '1px dashed var(--fg-30)', background: 'var(--bg)',
            color: 'var(--fg-55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer',
          }}
        >
          DEV: jump +2 wks
        </button>
      )}

      {/* Lineup picker: opens the next upcoming show with 3+ acts on the bill,
          where the Spotify/YouTube disc offers a picker instead of one search. */}
      {import.meta.env.DEV && (
        <button
          onClick={async () => {
            const { data } = await supabase
              .from('events').select('id, lineup')
              .eq('status', 'published').gte('starts_at', new Date().toISOString())
              .not('lineup', 'is', null)
              .order('starts_at', { ascending: true }).limit(300)
            const hit = (data ?? []).find(e => (e.lineup?.length ?? 0) >= 3)
            if (hit) navigate('/', { state: { openEventId: hit.id } })
          }}
          style={{
            position: 'fixed', left: 8, bottom: 180, zIndex: 50,
            padding: '4px 8px', border: '1px dashed var(--fg-30)', background: 'var(--bg)',
            color: 'var(--fg-55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer',
          }}
        >
          DEV: lineup picker
        </button>
      )}

      {import.meta.env.DEV && (
        <button
          onClick={() => {
            // Prints what every visible poster's discs will actually search for,
            // so a bad query is visible here instead of in Google's results.
            const rows = visibleEvents.slice(0, 60).map(ev => {
              const discs = discsFor(ev)
              return {
                title: ev.title,
                venue: ev.venue_name,
                category: ev.category,
                kind: isEventShaped(ev) ? 'event' : 'performer',
                discs: discs.join('+') || '(none)',
                ...Object.fromEntries(discs.map(d => [d, queryFor(ev, d)])),
              }
            })
            console.table(rows)
            console.log('[plaster] search queries for', rows.length, 'visible posters')
          }}
          style={{
            position: 'fixed', left: 8, bottom: 124, zIndex: 50,
            padding: '4px 8px', border: '1px dashed var(--fg-30)', background: 'var(--bg)',
            color: 'var(--fg-55)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, cursor: 'pointer',
          }}
        >
          DEV: search queries
        </button>
      )}


      {communityOpen && profile?.home_neighborhood && profile?.home_sextant && (
        <CommunityWall
          sextant={profile.home_sextant}
          neighborhood={profile.home_neighborhood}
          onClose={() => setCommunityOpen(false)}
        />
      )}

      {visibleEvents.length === 0 && events.length > 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, color: 'var(--fg-30)' }}>
            Nothing on the wall for this yet
          </p>
        </div>
      ) : (
      <PosterGrid
        dateRightSlot={calendarButton}
        onDateTap={() => setRangeOpen(true)}
        enableDesktopNav={desktopNav}
        events={visibleEvents}
        activeFilter={activeFilter}
        searchQuery={searchQuery}
        today={today}
        likedIds={likedIds}
        onDayChange={setActiveDay}
        onLike={handleLike}
        onActiveCategoryChange={setActivePosterCategory}
        onVenueTap={handleVenueTap}
        isAdminMode={isAdminMode}
        maxCols={wallPrefs.maxCols}
        openEventId={openEventLanding}
        onOpenEventHandled={() => navigate(location.pathname, { replace: true, state: null })}
        onEventSaved={(eventId, newPosterUrl) => {
          if (newPosterUrl) {
            // Capture the current poster URL before overwriting so undo can restore it
            setEvents(prev => {
              const old = prev.find(e => e.id === eventId)
              if (old?.poster_url) setPrevUrlMap(p => ({ ...p, [eventId]: old.poster_url! }))
              return prev.map(e => e.id === eventId ? { ...e, poster_url: newPosterUrl + '?t=' + Date.now() } : e)
            })
          }
          fetchEvents()
        }}
        prevUrlMap={prevUrlMap}
        onUndoCrop={handleUndoCrop}
        onConfirmCrop={handleConfirmCrop}
        onNearEnd={handleNearEnd}
      />
      )}

    </div>
    <PreferencesPanel open={prefsOpen} onClose={() => setPrefsOpen(false)} context="wall" />
    </>
  )
}
