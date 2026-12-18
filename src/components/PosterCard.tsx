import { useRef, useState, useEffect } from 'react'
import { isHolidayEvent, HOLIDAY_FILTER } from '@/lib/holiday'
import { useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { type WallEvent } from '@/types/event'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { AdminEditModal } from './AdminEditModal'
import { MentionInput } from '@/components/MentionInput'
import { pickHeart, type PickedHeart } from '@/lib/pickHeart'
import { GifPicker } from '@/components/GifPicker'
import { GifMessage } from '@/components/GifMessage'
import { reportGifShare, type SelectedGif } from '@/lib/klipy'
import { getKlipyId } from '@/lib/klipyId'
import { ReportContentSheet } from '@/components/ReportContentSheet'
import { moderateText, moderationMessage } from '@/lib/contentFilter'
import { useGuestGate } from '@/components/GuestGate'
import { fetchArtistTags, type ArtistTag } from '@/lib/venueClaims'
import { SoldOutChip } from '@/components/SoldOutChip'
import { SlapSheet } from '@/components/SlapSheet'
import { SlapHand } from '@/components/SlapHand'
import { posterThumb } from '@/lib/posterThumb'
import { MusicEmbed } from '@/components/MusicEmbed'
import { ClaimShow } from '@/components/ClaimShow'
import { ArtistRail } from '@/components/ArtistRail'
import { fetchApprovedTrack } from '@/lib/eventClaims'
import { reportTourAction, isIntercepted } from '@/lib/tourBus'
import { DescriptionText } from './DescriptionText'

// ── Types ──────────────────────────────────────────────────────────────────

interface Props {
  event: WallEvent
  cols: number
  activeFilter: string
  isLiked: boolean
  isActive?: boolean
  /** Within a couple of posters of the active one (1-col): prefetch panel data. */
  isNear?: boolean
  onDoubleTap?: (event: WallEvent) => void
  onLike: (eventId: string) => void
  isAdminMode?: boolean
  onEventSaved?: (eventId: string, newPosterUrl?: string) => void
  previousPosterUrl?: string
  onUndoCrop?: () => void
  onConfirmCrop?: () => void
  enableDesktopNav?: boolean
  // 1-col panel persistence. restingPanel is the panel (0=poster, 1=info, 2=wall)
  // every card rests on — owned by the parent PosterGrid as state, so all cards
  // render pre-positioned and an incoming card never flashes its poster. The card
  // reports a settled swipe via onPanelSettled; the grid lifts it to restingPanel.
  restingPanel?: 0 | 1 | 2
  onPanelSettled?: (panel: 0 | 1 | 2) => void
  // viewTransitionName for the multi-col root, so a surviving poster glides to its
  // new slot during a filter-change View Transition. Multi-col only; undefined in 1-col.
  transitionName?: string
  // The event's Portland-local day ("YYYY-MM-DD"), stamped on the multi-col root as
  // data-day so PosterGrid's IntersectionObserver can read the active day from the
  // top of the viewport without depending on scroll events.
  dayKey?: string
}

interface EventDetail {
  description: string | null
  address: string | null
  description_breaks: boolean | null
}

interface WallPost {
  id: string
  user_id: string
  body: string | null
  like_count: number
  created_at: string
  is_venue_post: boolean
  parent_id: string | null
  deleted_at: string | null
  media_url?: string | null
  media_type?: string | null
  media_width?: number | null
  media_height?: number | null
  profiles: {
    username: string | null
    avatar_diamond_url: string | null
    avatar_url: string | null
  } | null
}

function groupPostsWithReplies(flatPosts: WallPost[]): (WallPost & { replies: WallPost[] })[] {
  const topLevel = flatPosts.filter(p => p.parent_id === null)
  const repliesByParent = new Map<string, WallPost[]>()
  for (const post of flatPosts) {
    if (post.parent_id) {
      if (!repliesByParent.has(post.parent_id)) repliesByParent.set(post.parent_id, [])
      repliesByParent.get(post.parent_id)!.push(post)
    }
  }
  for (const replies of repliesByParent.values()) {
    replies.sort((a, b) => a.created_at.localeCompare(b.created_at))
  }
  return topLevel.map(post => ({ ...post, replies: repliesByParent.get(post.id) ?? [] }))
}

// ── Helpers ────────────────────────────────────────────────────────────────

export function matchesFilter(event: WallEvent, filter: string, isLiked: boolean): boolean {
  if (filter === 'All') return true
  if (filter === '♥') return isLiked
  // Holiday cuts across categories — it's read off the title, not stored.
  if (filter === HOLIDAY_FILTER) return isHolidayEvent(event)
  return event.category === filter
}

// timeTbd means the source printed no start time and starts_at's clock is a
// placeholder (migration 126). Show the day alone rather than a time nobody
// published — an invented 8pm reads as fact and sends people to a closed door.
function formatDateTime(iso: string, showTimes?: string[] | null, timeTbd?: boolean | null): string {
  const d = new Date(iso)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const isToday = d.toDateString() === today.toDateString()
  const isTomorrow = d.toDateString() === tomorrow.toDateString()
  // Daytime events (before 5pm) say "Today" — "Tonight at 9 AM" reads wrong
  const dayLabel = isToday ? (d.getHours() < 17 ? 'Today' : 'Tonight') : isTomorrow ? 'Tomorrow'
    : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  const fmtTime = (s: string) => new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
  if (showTimes && showTimes.length >= 2) {
    const times = showTimes.map(fmtTime)
    const timesStr = times.length === 2
      ? `${times[0]} & ${times[1]}`
      : `${times.slice(0, -1).join(', ')} & ${times[times.length - 1]}`
    return `${dayLabel} · ${timesStr}`
  }
  if (timeTbd) return `${dayLabel} · Time TBA`
  return `${dayLabel} · ${fmtTime(iso)}`
}

function formatDatePill(iso: string): string {
  const d = new Date(iso)
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()
  const month   = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  return `${weekday} ${month} ${d.getDate()}`
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

// ── HeartPill (2-5 col) ────────────────────────────────────────────────────

function HeartPill({ count, isLiked, onLike }: { count: number; isLiked: boolean; onLike: () => void }) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onLike() }}
      style={{
        position: 'absolute', top: 6, right: 6,
        background: 'rgba(0,0,0,0.52)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        borderRadius: 20,
        padding: '3px 7px',
        display: 'flex', alignItems: 'center', gap: 3,
        color: '#f0ece3',
        fontFamily: '"Space Grotesk", sans-serif',
        fontSize: 11, fontWeight: 500, lineHeight: 1,
        userSelect: 'none', cursor: 'pointer',
        zIndex: 2,
      }}
    >
      <svg width="11" height="10" viewBox="0 0 24 22"
        fill={isLiked ? 'currentColor' : 'none'}
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21C12 21 2 13.5 2 7a5 5 0 0 1 10 0 5 5 0 0 1 10 0c0 6.5-10 14-10 14z" />
      </svg>
      {count}
    </div>
  )
}

const PANEL_PCT = [-20, -40, -60] as const
const TAN60 = Math.tan(Math.PI / 3)

export function PosterCard({ event, cols, activeFilter, isLiked, isActive, isNear = false, onDoubleTap, onLike, isAdminMode, onEventSaved, previousPosterUrl, onUndoCrop, onConfirmCrop, enableDesktopNav = false, restingPanel = 0, onPanelSettled, transitionName, dayKey }: Props) {
  const { user, isAdmin } = useAuth()
  const { requireAuth } = useGuestGate()
  const navigate = useNavigate()

  // Approved artist tags ("@lowdownbrass") for the info panel — public via
  // SECURITY DEFINER RPC so guests see them too. Loaded once per active card.
  const [artistTags, setArtistTags] = useState<ArtistTag[]>([])
  useEffect(() => {
    if (!isActive || cols !== 1) return
    let cancelled = false
    fetchArtistTags(event.id).then(tags => { if (!cancelled) setArtistTags(tags) })
    return () => { cancelled = true }
  }, [isActive, cols, event.id])
  const matches = matchesFilter(event, activeFilter, isLiked)
  // Search no longer dims, it filters -- the wall is handed matches only.
  //
  // Dimming made sense when search ran in memory over the whole loaded list.
  // Now search runs in Postgres across fields the client never receives, above
  // all `description`, where the genre actually lives. So a card could arrive
  // as a genuine match for "jazz" while this component, seeing only title,
  // venue and category, concluded it did not match and ghosted it to 18%.
  // Most of a jazz search came back greyed out.
  //
  // Both call sites pre-filter (Wall by server results, StaffPreview passes no
  // query), so no non-matching card ever reaches here to dim.
  const dimmed = activeFilter !== 'All' && !matches
  const gradient = `linear-gradient(160deg, ${event.color1} 0%, ${event.color2} 100%)`

  const [showEdit, setShowEdit] = useState(false)
  const [confirmToast, setConfirmToast] = useState(false)
  const [slapOpen, setSlapOpen] = useState(false)
  // During the tour's slap step, force-close the sheet on step change so it never
  // lingers over the bottom nav on the next (Line Up) step.
  useEffect(() => {
    const close = () => setSlapOpen(false)
    window.addEventListener('plaster-tour-cleanup', close)
    return () => window.removeEventListener('plaster-tour-cleanup', close)
  }, [])
  const [slapCount, setSlapCount] = useState<number | null>(null)
  const [popHeart, setPopHeart] = useState<PickedHeart | null>(null)


  // ── 2-5 col: double-tap → zoom to 1-col ───────────────────────────────
  const lastTap = useRef(0)
  function handleTap() {
    const now = Date.now()
    if (now - lastTap.current < 300) { onDoubleTap?.(event); reportTourAction('open-poster') }
    lastTap.current = now
  }

  // ── 1-col: 3-panel strip state ─────────────────────────────────────────
  const stripRef = useRef<HTMLDivElement>(null)
  const railTouchRef = useRef(false)          // touch started on the artist rail → ignore for swipe/like
  const [railSummon, setRailSummon] = useState(0) // bump to re-show the rail on tap
  const panelIdxRef = useRef<0 | 1 | 2>(restingPanel)
  const [panelIdx, _setPanelIdx] = useState<0 | 1 | 2>(restingPanel)
  useEffect(() => { if (panelIdx === 1) reportTourAction('swipe') }, [panelIdx])
  const loopingRef = useRef(false)

  // Commit a panel as this card's final value. shared=true reports it up to the
  // grid (onPanelSettled → restingPanel) so every other card follows. The
  // render-phase mirror below adopts the grid's value directly (no setPanelIdx)
  // so it never echoes straight back up.
  function setPanelIdx(i: 0 | 1 | 2, shared = true) {
    panelIdxRef.current = i
    _setPanelIdx(i)
    if (shared) onPanelSettled?.(i)
  }

  // Pre-position the active card on the grid's resting panel — render-phase
  // prop→state sync (React's pattern for adjusting state when a prop changes).
  // When a card scrolls into view and becomes active it adopts restingPanel HERE,
  // before paint, so it never flashes panel 0. Inactive cards stay render-pure via
  // the transform below. Guarded against mid-loop so a wrap animation isn't cut.
  if (cols === 1 && isActive && !loopingRef.current && panelIdx !== restingPanel) {
    panelIdxRef.current = restingPanel
    _setPanelIdx(restingPanel)
  }

  // ── Fetch panel data ahead of arriving on a non-poster panel ──
  // (Swiping from the poster fetches via shiftPanel; this covers scrolling
  // vertically while the wall rests on info/wall.) Done for the cards NEAR the
  // active one, not just the active one: fetching only on arrival meant the
  // loading placeholder was painted mid-scroll and the description landed a
  // beat later, and iOS WebKit left stale tiles of the placeholder over the
  // finished text (grey bar + sliced lines). Prefetched, the card arrives with
  // its final content and nothing swaps in view.
  useEffect(() => {
    if (cols !== 1 || !(isActive || isNear)) return
    if (restingPanel > 0 && !detailFetched.current) fetchPanelData()
  }, [isActive, isNear, cols, restingPanel]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── 1-col: lazy-fetched data ─────────────────────────────────────────
  const detailFetched = useRef(false)
  const [detail, setDetail] = useState<EventDetail | null>(null)
  const [attendeeCount, setAttendeeCount] = useState(0)
  const [isAttending, setIsAttending] = useState(false)
  const [attendLoading, setAttendLoading] = useState(false)
  const [posts, setPosts] = useState<WallPost[]>([])
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set())
  const [newPostText, setNewPostText] = useState('')
  const [postError, setPostError] = useState<string | null>(null)
  const [postLoading, setPostLoading] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContext, setReplyContext] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [gifPickerOpen, setGifPickerOpen] = useState(false)
  const [pendingGif,    setPendingGif]    = useState<SelectedGif | null>(null)
  const [pendingGifQuery, setPendingGifQuery] = useState<string>('')
  const [reportingPost, setReportingPost] = useState<{ id: string; userId: string } | null>(null)
  const [reported, setReported] = useState(false)
  const [reportCount, setReportCount] = useState(event.sold_out_report_count ?? 0)
  const [showTrack, setShowTrack] = useState<{ trackUrl: string; username: string | null } | null>(null)
  const [trackPlayerOpen, setTrackPlayerOpen] = useState(false)

  function fetchPanelData() {
    if (detailFetched.current) return
    detailFetched.current = true

    // Layer 2: an approved per-show track (if any) → poster "Listen" chip.
    fetchApprovedTrack(event.id).then(setShowTrack)

    supabase.from('events').select('description, address, description_breaks').eq('id', event.id).single()
      .then(({ data }) => { if (data) setDetail(data as EventDetail) })

    // Counting rows directly would now undercount: migration 120 restricts
    // attendee ROWS to yourself and your mutual follows. The count is an
    // aggregate that names nobody, so it has its own function — which also
    // fixes guests, who previously counted rows they couldn't see and got 0.
    supabase.rpc('event_attendee_count', { p_event_id: event.id })
      .then(({ data }) => setAttendeeCount(typeof data === 'number' ? data : 0))

    if (user) {
      supabase.from('attendees').select('id')
        .eq('event_id', event.id).eq('user_id', user.id).maybeSingle()
        .then(({ data }) => setIsAttending(!!data))
    }

    // Guests get a sign-up teaser instead of the post wall (and RLS locks
    // event_wall_posts to signed-in users anyway) — skip the fetch entirely.
    if (user) fetchPosts()

    if (user) {
      // Scope to THIS event's posts via an inner join — previously this pulled
      // the user's entire lifetime post-like history on every card activation
      // (unbounded growth). We only need likes for the posts shown here.
      supabase.from('post_likes')
        .select('post_id, event_wall_posts!inner(event_id)')
        .eq('user_id', user.id)
        .eq('event_wall_posts.event_id', event.id)
        .then(({ data }) => {
          setLikedPostIds(new Set((data ?? []).map((r: { post_id: string }) => r.post_id)))
        })
    }
  }

  function fetchPosts() {
    supabase.from('event_wall_posts')
      .select('id, user_id, body, like_count, created_at, is_venue_post, parent_id, deleted_at, media_url, media_type, media_width, media_height, profiles(username, avatar_diamond_url, avatar_url)')
      .eq('event_id', event.id)
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => setPosts((data as WallPost[] | null) ?? []))
  }

  // ── 1-col: panel navigation ───────────────────────────────────────────
  function shiftPanel(dir: 1 | -1) {
    if (loopingRef.current) return
    const el = stripRef.current
    if (!el) return
    const cur = panelIdxRef.current

    if (cur === 0) fetchPanelData()

    // Carousel swipe within an event = immediate view
    if (dwellTimerRef.current) { clearTimeout(dwellTimerRef.current); dwellTimerRef.current = null }
    registerView()

    if (dir === 1) {
      if (cur === 2) {
        loopingRef.current = true
        el.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)'
        el.style.transform = 'translateX(-80%)'
        setTimeout(() => {
          const el2 = stripRef.current
          if (el2) { el2.style.transition = 'none'; el2.style.transform = `translateX(${PANEL_PCT[0]}%)` }
          setPanelIdx(0)
          loopingRef.current = false
        }, 300)
      } else {
        const next = (cur + 1) as 1 | 2
        el.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)'
        el.style.transform = `translateX(${PANEL_PCT[next]}%)`
        setPanelIdx(next)
      }
    } else {
      if (cur === 0) {
        loopingRef.current = true
        el.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)'
        el.style.transform = 'translateX(0%)'
        setTimeout(() => {
          const el2 = stripRef.current
          if (el2) { el2.style.transition = 'none'; el2.style.transform = `translateX(${PANEL_PCT[2]}%)` }
          setPanelIdx(2)
          loopingRef.current = false
        }, 300)
      } else {
        const prev = (cur - 1) as 0 | 1
        el.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)'
        el.style.transform = `translateX(${PANEL_PCT[prev]}%)`
        setPanelIdx(prev)
      }
    }
  }

  // ── 1-col: bidirectional swipe ────────────────────────────────────────
  const cardRef = useRef<HTMLDivElement>(null)
  const wheelCooldownRef = useRef(false)
  const swipe = useRef({
    active: false,
    startX: 0,
    startY: 0,
    isHorizontal: null as boolean | null,
    cardW: 0,
    movedSignificantly: false,
  })
  const lastTapTimeRef = useRef(0)

  useEffect(() => {
    if (cols !== 1) return
    const el = cardRef.current
    if (!el) return

    const onStart = (e: TouchEvent) => {
      // Taps that start on the artist rail belong to the rail — never swipe/like.
      railTouchRef.current = !!((e.target as HTMLElement)?.closest?.('[data-artist-rail]'))
      if (railTouchRef.current) return
      if (e.touches.length !== 1 || loopingRef.current) return
      swipe.current = {
        active: true,
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        isHorizontal: null,
        cardW: el.clientWidth,
        movedSignificantly: false,
      }
      const strip = stripRef.current
      if (strip) strip.style.transition = 'none'
    }

    const onMove = (e: TouchEvent) => {
      if (railTouchRef.current) return
      const s = swipe.current

      // If a second finger lands during a swipe, abort and snap back —
      // user is starting a pinch.
      if (e.touches.length !== 1) {
        if (s.active) {
          s.active = false
          const strip = stripRef.current
          if (strip) {
            strip.style.transition = 'transform 0.2s ease'
            strip.style.transform = `translateX(${PANEL_PCT[panelIdxRef.current]}%)`
          }
        }
        return
      }

      if (!s.active) return

      const dx = e.touches[0].clientX - s.startX
      const dy = e.touches[0].clientY - s.startY

      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        s.movedSignificantly = true
      }

      if (s.isHorizontal === null) {
        s.isHorizontal = Math.abs(dy) <= Math.abs(dx) * TAN60
      }

      if (!s.isHorizontal) {
        s.active = false
        const strip = stripRef.current
        if (strip) {
          strip.style.transition = 'none'
          strip.style.transform = `translateX(${PANEL_PCT[panelIdxRef.current]}%)`
        }
        return
      }

      e.preventDefault()

      const strip = stripRef.current
      if (!strip) return
      const dragPct = (dx / (5 * s.cardW)) * 100
      strip.style.transform = `translateX(${PANEL_PCT[panelIdxRef.current] + dragPct}%)`
    }

    const onEnd = (e: TouchEvent) => {
      if (railTouchRef.current) { railTouchRef.current = false; return }
      const s = swipe.current

      // If other fingers are still down, the pinch isn't fully ended yet —
      // bail without committing a swipe.
      if (e.touches.length > 0) {
        s.active = false
        return
      }

      if (!s.active) { s.active = false; return }

      const endX = e.changedTouches[0].clientX
      const endY = e.changedTouches[0].clientY
      const dx = endX - s.startX
      const dy = endY - s.startY

      // Double-tap-to-like: only on poster panel (panelIdx 0), no significant movement
      if (!s.movedSignificantly && Math.abs(dx) < 10 && Math.abs(dy) < 10 && panelIdxRef.current === 0) {
        setRailSummon(v => v + 1) // any tap on the poster re-summons the artist rail
        const now = Date.now()
        if (now - lastTapTimeRef.current < 300) {
          lastTapTimeRef.current = 0
          reportTourAction('like')
          if (!isLiked) {
            onLike(event.id)
            registerView()
          }
          const heart = pickHeart()
          setPopHeart(heart)
          setTimeout(() => setPopHeart(null), 700)
          s.active = false
          return
        }
        lastTapTimeRef.current = now
      }

      if (s.isHorizontal !== true) { s.active = false; return }
      s.active = false

      if (Math.abs(dx) > 50) {
        shiftPanel(dx < 0 ? 1 : -1)
      } else {
        const strip = stripRef.current
        if (strip) {
          strip.style.transition = 'transform 0.2s ease'
          strip.style.transform = `translateX(${PANEL_PCT[panelIdxRef.current]}%)`
        }
      }
    }

    el.addEventListener('touchstart', onStart, { passive: false })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd)
    el.addEventListener('touchcancel', onEnd)
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
    }
  }, [cols, isLiked]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Desktop click-drag nav (opt-in, 1-col only) ───────────────────────
  // Mirrors the touch swipe above — same 60° angle test, same 50px commit
  // threshold, same live strip transform — but driven by the mouse, since a
  // desktop pointer fires no touch events at all. Gated on enableDesktopNav so
  // it exists only where a mouse is the input: the Staff preview. Phones never
  // reach it, and nothing about the touch path changes.
  useEffect(() => {
    if (!enableDesktopNav || cols !== 1) return
    const el = cardRef.current
    if (!el) return
    let startX = 0, startY = 0, dragging = false, horizontal: boolean | null = null

    const onDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      // Let the real controls keep their clicks.
      if ((e.target as HTMLElement).closest('button, a, input, textarea, select')) return
      startX = e.clientX; startY = e.clientY; dragging = true; horizontal = null
    }
    const onMove = (e: MouseEvent) => {
      if (!dragging || loopingRef.current) return
      const dx = e.clientX - startX, dy = e.clientY - startY
      if (horizontal === null) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        horizontal = Math.abs(dy) <= Math.abs(dx) * TAN60
        if (!horizontal) { dragging = false; return }
      }
      e.preventDefault() // stop the browser starting a text/image drag
      const strip = stripRef.current
      if (!strip) return
      strip.style.transition = 'none'
      const dragPct = (dx / (5 * el.clientWidth)) * 100
      strip.style.transform = `translateX(${PANEL_PCT[panelIdxRef.current] + dragPct}%)`
    }
    const onUp = (e: MouseEvent) => {
      if (!dragging) return
      dragging = false
      if (horizontal !== true) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 50) {
        shiftPanel(dx < 0 ? 1 : -1)
      } else {
        const strip = stripRef.current
        if (strip) {
          strip.style.transition = 'transform 0.2s ease'
          strip.style.transform = `translateX(${PANEL_PCT[panelIdxRef.current]}%)`
        }
      }
    }
    el.addEventListener('mousedown', onDown)
    // move/up on window so a drag that leaves the card still finishes cleanly
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      el.removeEventListener('mousedown', onDown)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [enableDesktopNav, cols]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Desktop wheel nav (opt-in, 1-col only) ────────────────────────────
  useEffect(() => {
    if (!enableDesktopNav || cols !== 1) return
    const el = cardRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (wheelCooldownRef.current || loopingRef.current) return
      const { deltaX, deltaY } = e
      if (Math.abs(deltaX) <= Math.abs(deltaY) || Math.abs(deltaX) < 8) return
      e.preventDefault()
      shiftPanel(deltaX > 0 ? 1 : -1)
      wheelCooldownRef.current = true
      setTimeout(() => { wheelCooldownRef.current = false }, 600)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [enableDesktopNav, cols]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── View tracking (1-col only) ────────────────────────────────────────
  // Fires register_event_view on: 3s continuous dwell, carousel swipe, like, wall post.
  // DB handles 3-hour per-event refractory — repeated calls within window are no-ops.
  const dwellTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function registerView() {
    if (cols !== 1) return
    // register_event_view is granted to authenticated only — skip for guests
    // (their call would just error; guest views intentionally don't count).
    if (!user) return
    supabase.rpc('register_event_view', { p_event_id: event.id })
      .then(({ error }) => { if (error) console.warn('view tracking failed', error) })
  }

  // Dwell: 3s timer starts when card becomes active in 1-col, resets on new event
  useEffect(() => {
    if (cols !== 1 || !isActive) {
      if (dwellTimerRef.current) { clearTimeout(dwellTimerRef.current); dwellTimerRef.current = null }
      return
    }
    dwellTimerRef.current = setTimeout(() => { registerView() }, 3000)
    return () => { if (dwellTimerRef.current) { clearTimeout(dwellTimerRef.current); dwellTimerRef.current = null } }
  }, [isActive, event?.id, cols]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── RSVP ──────────────────────────────────────────────────────────────
  async function toggleAttend() {
    if (!user || attendLoading) return
    setAttendLoading(true)
    if (isAttending) {
      await supabase.from('attendees').delete().eq('event_id', event.id).eq('user_id', user.id)
      setIsAttending(false); setAttendeeCount((c) => Math.max(0, c - 1))
    } else {
      await supabase.from('attendees').insert({ event_id: event.id, user_id: user.id })
      setIsAttending(true); setAttendeeCount((c) => c + 1)
      reportTourAction('rsvp')
    }
    setAttendLoading(false)
  }

  // ── Sold-out report ───────────────────────────────────────────────────
  async function handleReportSoldOut() {
    if (!user || reported) return
    setReported(true); setReportCount(c => c + 1)
    const { data, error } = await supabase.rpc('report_sold_out', { p_event_id: event.id })
    if (error) { setReported(false); setReportCount(c => Math.max(0, c - 1)) }
    else if (typeof data === 'number') setReportCount(data)
  }

  // ── Post like ──────────────────────────────────────────────────────────
  async function togglePostLike(postId: string) {
    if (!user) return
    if (likedPostIds.has(postId)) {
      await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id)
      await supabase.rpc('add_post_like_count', { p_post_id: postId, delta: -1 })
      setLikedPostIds((prev) => { const s = new Set(prev); s.delete(postId); return s })
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, like_count: Math.max(0, p.like_count - 1) } : p))
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id })
      await supabase.rpc('add_post_like_count', { p_post_id: postId, delta: 1 })
      setLikedPostIds((prev) => new Set([...prev, postId]))
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, like_count: p.like_count + 1 } : p))
    }
  }

  // ── Submit post ────────────────────────────────────────────────────────
  async function submitPost() {
    if (!user || (!newPostText.trim() && !pendingGif) || postLoading) return
    // Objectionable-content gate (Apple 1.2)
    const postVerdict = moderateText(newPostText.trim())
    if (!postVerdict.ok) { setPostError(moderationMessage(postVerdict, 'post')); return }
    setPostError(null)
    setPostLoading(true)
    const gif = pendingGif
    const gifQuery = pendingGifQuery
    setPendingGif(null)
    setPendingGifQuery('')
    setGifPickerOpen(false)
    const trimmedText = newPostText.trim()
    const insertRow = {
      event_id: event.id,
      user_id: user.id,
      body: trimmedText ? trimmedText : null,
      ...(gif ? {
        media_url: gif.url,
        media_type: 'gif',
        media_width: gif.width,
        media_height: gif.height,
        media_source_id: gif.sourceId,
      } : {}),
    }
    const { error } = await supabase.from('event_wall_posts').insert(insertRow)
    if (!error) {
      if (gif) reportGifShare(gif.sourceId, getKlipyId(), gifQuery)
      setNewPostText('')
      fetchPosts()
      registerView()
    }
    setPostLoading(false)
  }

  // ── Submit reply ──────────────────────────────────────────────────────
  async function submitReply(parentId: string) {
    if (!user || !replyText.trim() || postLoading) return
    // Objectionable-content gate (Apple 1.2)
    const replyVerdict = moderateText(replyText.trim())
    if (!replyVerdict.ok) { setPostError(moderationMessage(replyVerdict, 'reply')); return }
    setPostError(null)
    setPostLoading(true)
    const { error } = await supabase.from('event_wall_posts').insert({
      event_id: event.id, user_id: user.id, body: replyText.trim(), parent_id: parentId,
    })
    if (!error) { setReplyText(''); setReplyingTo(null); setReplyContext(null); fetchPosts() }
    setPostLoading(false)
  }

  // ── Delete post ────────────────────────────────────────────────────────
  async function deletePost(postId: string) {
    if (!window.confirm('Delete this post?')) return
    const { error } = await supabase.rpc('delete_wall_post', { p_post_id: postId })
    if (!error) fetchPosts()
  }

  // ── 1-col render ──────────────────────────────────────────────────────
  if (cols === 1) {
    return (
      <div
        ref={cardRef}
        data-tour="onecol"
        data-poster-id={event.id}
        style={{
          height: '100%',
          background: 'var(--bg)',
          scrollSnapAlign: 'start',
          opacity: dimmed ? 0.18 : 1,
          filter: dimmed ? 'grayscale(0.5)' : 'none',
          transition: 'opacity 0.25s ease, filter 0.25s ease',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          ref={stripRef}
          style={{
            display: 'flex',
            width: '500%',
            height: '100%',
            // Active card follows its local panelIdx (so the imperative swipe
            // transition's endpoint matches what React re-applies); inactive cards
            // render straight from the grid's restingPanel, so every off-screen card
            // is already standing on the shared panel before it scrolls into view —
            // no per-card correction, no poster flash. Swipe drag and shiftPanel
            // still drive the active strip imperatively; React only re-applies the
            // same endpoint on the post-commit re-render.
            //
            // No willChange / layer promotion here: a permanent willChange on every
            // card's 500% strip promoted ~200 GPU layers and exhausted WKWebView tile
            // memory. (1-col tearing is investigated separately via the tear lab.)
            transform: `translateX(${PANEL_PCT[isActive ? panelIdx : restingPanel]}%)`,
          }}
        >
          {/* Panel 0: PostWallClone */}
          <div style={{ width: '20%', flexShrink: 0, height: '100%', background: 'var(--bg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {renderPostWall()}
          </div>

          {/* Panel 1: Poster */}
          <div style={{ width: '20%', flexShrink: 0, height: '100%', position: 'relative', background: 'var(--bg)' }}>
            {renderPosterContent()}
            {panelIdx === 0 && (
              <div style={{ position: 'absolute', bottom: 'max(18px, env(safe-area-inset-bottom))', left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 10, pointerEvents: 'none' }}>
                <span style={{ fontSize: 18, letterSpacing: '0.25em', color: 'rgba(255,255,255,0.22)', lineHeight: 1, userSelect: 'none' }}>· · ·</span>
              </div>
            )}
            {panelIdx === 0 && (
              <div style={{
                position: 'absolute',
                bottom: 'env(safe-area-inset-bottom)',
                right: 0,
                padding: '6px 12px',
                background: 'var(--bg)',
                color: 'var(--fg)',
                fontFamily: '"Barlow Condensed", sans-serif',
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                borderRadius: 0,
                zIndex: 5,
                pointerEvents: 'none',
                userSelect: 'none',
              }}>
                {formatDatePill(event.starts_at)}
              </div>
            )}
            {/* Layer 2: "Listen" chip — mirrors the date pill, opens the track player */}
            {panelIdx === 0 && showTrack && (
              <button
                onClick={e => { e.stopPropagation(); setTrackPlayerOpen(true) }}
                aria-label="Hear this show"
                style={{
                  position: 'absolute', bottom: 'env(safe-area-inset-bottom)', left: 0,
                  padding: '6px 12px', background: 'var(--bg)', color: 'var(--fg)', border: 'none',
                  fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 13,
                  letterSpacing: '0.1em', textTransform: 'uppercase', zIndex: 6, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                <span style={{ width: 0, height: 0, borderLeft: '9px solid var(--fg)', borderTop: '6px solid transparent', borderBottom: '6px solid transparent' }} />
                Listen
              </button>
            )}
            {/* Artist media rail — fallback when no claimed track; music/comedy only */}
            {panelIdx === 0 && !showTrack && <ArtistRail event={event} summon={railSummon} tourAnchor={isActive} />}
          </div>

          {/* Panel 2: Info */}
          <div style={{ width: '20%', flexShrink: 0, height: '100%', background: 'var(--bg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {renderInfo()}
          </div>

          {/* Panel 3: PostWall */}
          <div style={{ width: '20%', flexShrink: 0, height: '100%', background: 'var(--bg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {renderPostWall()}
          </div>

          {/* Panel 4: PosterClone */}
          <div style={{ width: '20%', flexShrink: 0, height: '100%', position: 'relative', background: 'var(--bg)' }}>
            {renderPosterContent()}
          </div>
        </div>

        {/* Layer 2: per-show track player — slim bar, opened from the Listen chip */}
        {trackPlayerOpen && showTrack && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 30, background: 'var(--bg)', borderTop: '1px solid var(--fg-15)', padding: '8px 10px calc(8px + env(safe-area-inset-bottom))' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontFamily: '"Barlow Condensed", sans-serif', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--fg-55)' }}>
                {showTrack.username ? `♪ @${showTrack.username}` : '♪ Listen'}
              </span>
              <button onClick={e => { e.stopPropagation(); setTrackPlayerOpen(false) }} aria-label="Close player" style={{ background: 'none', border: 'none', color: 'var(--fg-40)', fontSize: 18, cursor: 'pointer', lineHeight: 1 }}>✕</button>
            </div>
            <MusicEmbed url={showTrack.trackUrl} autoLoad />
          </div>
        )}

        {/* Desktop nav chevrons (opt-in) */}
        {enableDesktopNav && (
          <>
            <button
              onClick={e => { e.stopPropagation(); shiftPanel(-1) }}
              style={{
                position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)',
                zIndex: 15,
                background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8,
                width: 32, height: 48,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'rgba(255,255,255,0.7)', fontSize: 20,
                cursor: 'pointer', userSelect: 'none',
              }}
            >‹</button>
            <button
              onClick={e => { e.stopPropagation(); shiftPanel(1) }}
              style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                zIndex: 15,
                background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8,
                width: 32, height: 48,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'rgba(255,255,255,0.7)', fontSize: 20,
                cursor: 'pointer', userSelect: 'none',
              }}
            >›</button>
          </>
        )}

        {/* Heart pop overlay — double-tap-to-like */}
        {popHeart && (
          <div
            key={popHeart.src + String(Date.now())}
            style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none', zIndex: 30,
            }}
          >
            <img
              src={popHeart.src}
              alt=""
              style={{
                width: popHeart.isSpecial ? '96%' : '55%',
                height: 'auto',
                maxHeight: popHeart.isSpecial ? '96%' : '55%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.6))',
                animation: 'heartPop 700ms ease-out forwards',
              }}
            />
          </div>
        )}

        {/* Confirm ✓ / Undo ↩ pills — shown in admin mode when a recent crop exists */}
        {isAdminMode && previousPosterUrl && !showEdit && (
          <div style={{
            position: 'absolute',
            bottom: 'max(60px, calc(env(safe-area-inset-bottom) + 46px))',
            left: 0, right: 0,
            display: 'flex', justifyContent: 'center', gap: 8,
            zIndex: 21,
          }}>
            {confirmToast ? (
              <span style={{ padding: '5px 12px', background: 'rgba(0,0,0,0.7)', borderRadius: 20, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
                Locked in
              </span>
            ) : (
              <>
                <button
                  onClick={e => {
                    e.stopPropagation()
                    onConfirmCrop?.()
                    setConfirmToast(true)
                    setTimeout(() => setConfirmToast(false), 1800)
                  }}
                  style={{ padding: '5px 12px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(168,85,247,0.5)', borderRadius: 20, color: '#c084fc', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                >
                  Confirm ✓
                </button>
                <button
                  onClick={e => { e.stopPropagation(); onUndoCrop?.() }}
                  style={{ padding: '5px 12px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(239,68,68,0.45)', borderRadius: 20, color: 'rgba(239,68,68,0.8)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                >
                  Undo ↩
                </button>
              </>
            )}
          </div>
        )}

        {/* ✏️ edit button — outside the strip so it stays fixed over all panels */}
        {isAdminMode && (
          <button
            onClick={e => { e.stopPropagation(); setShowEdit(true) }}
            style={{
              position: 'absolute',
              bottom: 'max(14px, env(safe-area-inset-bottom))',
              right: 14,
              width: 34, height: 34,
              background: 'rgba(0,0,0,0.58)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: '1px solid rgba(168,85,247,0.55)',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, cursor: 'pointer', zIndex: 20,
            }}
          >
            ✏️
          </button>
        )}

        {showEdit && (
          <AdminEditModal
            event={event}
            onClose={() => setShowEdit(false)}
            onSaved={(newUrl) => { setShowEdit(false); onEventSaved?.(event.id, newUrl) }}
            onCropSaved={(newUrl) => onEventSaved?.(event.id, newUrl)}
            onUndo={() => onUndoCrop?.()}
          />
        )}

        <ReportContentSheet
          open={!!reportingPost}
          targetKind="wall_post"
          targetId={reportingPost?.id ?? ''}
          targetUserId={reportingPost?.userId ?? ''}
          onClose={() => setReportingPost(null)}
        />
      </div>
    )
  }

  // ── 2-5 col: blurred backdrop card ────────────────────────────────────
  return (
    <div
      data-tour="poster"
      data-day={dayKey}
      onClick={handleTap}
      onDoubleClick={enableDesktopNav ? () => onDoubleTap?.(event) : undefined}
      style={{
        aspectRatio: '2/3',
        position: 'relative',
        overflow: 'hidden',
        opacity: dimmed ? 0.18 : 1,
        filter: dimmed ? 'grayscale(0.5)' : 'none',
        transition: 'opacity 0.25s ease, filter 0.25s ease',
        cursor: 'pointer',
        userSelect: 'none',
        background: '#000',
        viewTransitionName: transitionName,
        // Skip rendering off-screen cards (multi-col only) so a tall wall stays
        // cheap to scroll. The 2:3 intrinsic size reserves the right box so there's
        // no layout shift; `auto` lets the browser remember each card's real size
        // after its first paint.
        contentVisibility: 'auto',
        containIntrinsicSize: 'auto 80px auto 120px',
      } as React.CSSProperties}
    >
      {event.poster_url ? (
        <>
          {/* Blurred backdrop — tiny thumbnail (40px via Supabase render endpoint), blurred to 24px.
              MUST be loading="lazy" — without it every mounted card (the whole wall, since
              content-visibility only skips paint, not network) eagerly hits the Supabase
              render endpoint at once → hundreds of parallel requests → ERR_INSUFFICIENT_RESOURCES. */}
          <img
            src={event.poster_url.replace('/object/public/', '/render/image/public/') + '?width=40&quality=20'}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'blur(24px)',
              transform: 'scale(1.15)',
              zIndex: 0,
            }}
          />
          {/* Main poster image */}
          <img
            src={posterThumb(event.poster_url, cols >= 4 ? 300 : 500) ?? event.poster_url}
            onError={e => { const img = e.currentTarget; img.onerror = null; img.src = event.poster_url! }}
            alt={event.title}
            loading="lazy"
            decoding="async"
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: event.fill_frame ? 'cover' : 'contain',
              objectPosition: event.fill_frame ? `${(event.focal_x ?? 0.5) * 100}% ${(event.focal_y ?? 0.5) * 100}%` : undefined,
              transform: !event.fill_frame && (event.poster_offset_x || event.poster_offset_y) ? `translate(${event.poster_offset_x ?? 0}%, ${event.poster_offset_y ?? 0}%)` : undefined,
              opacity: 1,
              pointerEvents: 'none',
              userSelect: 'none',
              zIndex: 1,
            }}
          />
        </>
      ) : (
        <div style={{ position: 'absolute', inset: 0, background: gradient }} />
      )}

      {cols <= 3 && (
        <HeartPill count={event.like_count} isLiked={isLiked} onLike={() => onLike(event.id)} />
      )}

      {isAdminMode && (
        <button
          onClick={e => { e.stopPropagation(); setShowEdit(true) }}
          style={{
            position: 'absolute', bottom: 6, left: 6,
            width: 28, height: 28,
            background: 'rgba(0,0,0,0.58)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            border: '1px solid rgba(168,85,247,0.55)',
            borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, cursor: 'pointer',
            zIndex: 3,
          }}
        >
          ✏️
        </button>
      )}

      {showEdit && (
        <AdminEditModal
          event={event}
          onClose={() => setShowEdit(false)}
          onSaved={(newUrl) => { setShowEdit(false); onEventSaved?.(event.id, newUrl) }}
          onCropSaved={(newUrl) => onEventSaved?.(event.id, newUrl)}
          onUndo={() => onUndoCrop?.()}
        />
      )}
    </div>
  )

  // ── Render helpers ─────────────────────────────────────────────────────

  function renderPosterContent() {
    return event.poster_url ? (
      <img
        src={event.poster_url}
        alt={event.title}
        // lazy/async: in 1-col the grid mounts a card for EVERY loaded event, so
        // without this the whole page's full-res posters (two imgs each: panel +
        // loop clone) fetch at once — ERR_INSUFFICIENT_RESOURCES / iOS memory
        // blowout. The browser now only loads posters near the viewport.
        loading="lazy"
        decoding="async"
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
    ) : (
      <div style={{ position: 'absolute', inset: 0, background: gradient }} />
    )
  }

  function renderInfo() {
    return (
      <>
        <div style={{ flexShrink: 0, paddingTop: 'max(14px, env(safe-area-inset-top))', padding: '14px 16px 12px', borderBottom: '1px solid var(--fg-08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 20, background: event.color2 + '33', border: `1px solid ${event.color2}55`, fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: event.color2 }}>
              {event.category || 'Event'}
            </span>
            {event.cancelled
              ? <SoldOutChip variant="cancelled" />
              : event.sold_out && <SoldOutChip />}
            <span style={{ marginLeft: 'auto', fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, color: 'var(--fg-30)', letterSpacing: '0.04em' }}>swipe → for wall</span>
          </div>
          <h2 style={{ margin: '8px 0 2px', fontFamily: '"Playfair Display", serif', fontSize: 22, fontWeight: 900, color: 'var(--fg)', lineHeight: 1.15 }}>
            {event.title}
          </h2>
          {event.venue_name && (
            <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: event.color2, fontWeight: 600 }}>
              {event.venue_name}
            </p>
          )}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--fg-40)', flexShrink: 0 }}>
              <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-65)' }}>
              {formatDateTime(event.starts_at, event.show_times, event.time_tbd)}
            </span>
          </div>

          {detail ? (
            <>
              {detail.address && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 12 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ color: 'var(--fg-40)', flexShrink: 0, marginTop: 1 }}>
                    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                  </svg>
                  <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-65)', lineHeight: 1.4 }}>{detail.address}</span>
                </div>
              )}

              {detail.description && (
                <DescriptionText
                  text={detail.description}
                  breaks={detail.description_breaks}
                  style={{ margin: '0 0 20px', fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-65)', lineHeight: 1.6 }}
                />
              )}

              {/* Approved artist tags — the band ON Plaster. Tap → their artist
                  page (guests get the sign-up gate; profiles are members-only). */}
              {artistTags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '-8px 0 20px' }}>
                  {artistTags.filter(t => t.username).map(t => (
                    <button
                      key={t.artist_id}
                      onClick={() => {
                        if (!requireAuth(`Sign up to see @${t.username} and follow artists you love`)) return
                        navigate(`/profile/${t.username}`)
                      }}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '3px 10px', borderRadius: 20,
                        background: event.color2 + '33', border: `1px solid ${event.color2}55`,
                        fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 700,
                        color: event.color2, cursor: 'pointer',
                      }}
                    >
                      <span style={{ fontSize: 9, lineHeight: 1 }}>◆</span>
                      @{t.username}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ height: 1, background: 'var(--fg-08)', margin: '0 0 16px' }} />

              {attendeeCount > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 10px' }}>
                  <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-55)' }}>
                    <strong style={{ color: 'var(--fg-80)', fontWeight: 700 }}>{attendeeCount}</strong> {attendeeCount === 1 ? 'person' : 'people'} going
                  </p>
                  {event.trending_score >= 12 && (
                    <span style={{ fontFamily: '"Barlow Condensed", sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#A855F7' }}>▲ Trending</span>
                  )}
                </div>
              )}

              {/* Guest mode: RSVP + slap stay full-color and inviting — the gate
                  happens on the tap, not on the look (Apple 5.1.1(v)). */}
              <button data-tour="rsvp" onClick={() => { if (!requireAuth("Sign up to say you're going — your shows stack up in your LINE UP")) return; if (isIntercepted('rsvp') && isAttending) { reportTourAction('rsvp'); return } toggleAttend() }} disabled={attendLoading} style={{ width: '100%', padding: '12px 0', borderRadius: 10, border: isAttending ? '1.5px solid var(--fg-25)' : 'none', background: isAttending ? 'transparent' : event.color2, color: isAttending ? 'var(--fg-65)' : '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, fontWeight: 700, cursor: attendLoading ? 'default' : 'pointer', opacity: attendLoading ? 0.6 : 1 }}>
                {isAttending ? "I'm Going ✓" : "I'll Be There"}
              </button>

              <button
                data-tour="slap"
                onClick={() => { if (!requireAuth('Sign up to slap this show to your friends')) return; if (isIntercepted('slap')) { reportTourAction('slap'); return } setSlapOpen(true) }}
                style={{ width: '100%', marginTop: 10, padding: '12px 0', borderRadius: 10, border: 'none', background: '#2a2622', color: '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                <SlapHand size={18} /> Slap your friends
              </button>

              {user && (() => {
                const reportLabel = reportCount >= 15
                  ? `${reportCount} users have flagged this event as sold out`
                  : (reported ? 'Passed it down, thanks' : 'Sold out? Pass it down')
                return (
                  <button onClick={handleReportSoldOut} disabled={reported}
                    style={{
                      width: '100%', boxSizing: 'border-box', marginTop: 10, padding: '3px 0',
                      borderRadius: 4, background: 'transparent',
                      border: '1px solid var(--fg-30)', color: 'var(--fg-30)',
                      fontFamily: '"Barlow Condensed", sans-serif', fontSize: 11, fontWeight: 700,
                      letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center',
                      cursor: reported ? 'default' : 'pointer', opacity: reported ? 0.6 : 1,
                    }}>
                    {reportLabel}
                  </button>
                )
              })()}

              {/* Layer 2: this show's track — credit (any viewer) + claim (artists) */}
              {showTrack && (
                <button onClick={() => setTrackPlayerOpen(true)} style={{ width: '100%', boxSizing: 'border-box', marginTop: 10, padding: '10px 12px', borderRadius: 10, border: '1px solid var(--fg-15)', background: 'var(--fg-08)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 0, height: 0, borderLeft: '10px solid var(--fg-65)', borderTop: '7px solid transparent', borderBottom: '7px solid transparent', flexShrink: 0 }} />
                  <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, fontWeight: 600, color: 'var(--fg)', textAlign: 'left' }}>
                    Hear this show{showTrack.username ? ` — @${showTrack.username}` : ''}
                  </span>
                </button>
              )}

              <ClaimShow eventId={event.id} active={!!isActive} />

              {/* Portaled to body — PosterCard's 1-col strip is transformed, which
                  would otherwise contain these position:fixed overlays and clip them. */}
              {slapOpen && createPortal(
                <SlapSheet
                  event={{ id: event.id, title: event.title, venue_name: event.venue_name ?? null, starts_at: event.starts_at ?? null }}
                  onClose={() => setSlapOpen(false)}
                  onSlapped={(_, count) => { setSlapOpen(false); setSlapCount(count); setTimeout(() => setSlapCount(null), 2200) }}
                />,
                document.body
              )}
              {slapCount !== null && createPortal(
                <div style={{ position: 'fixed', left: '50%', bottom: 90, transform: 'translateX(-50%)', zIndex: 90, background: '#2a2622', color: '#fff', padding: '10px 18px', borderRadius: 999, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, fontWeight: 600, boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                  Slapped {slapCount} friend{slapCount !== 1 ? 's' : ''} — chat's open
                </div>,
                document.body
              )}
            </>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                <div style={{ height: 13, width: '70%', background: 'var(--fg-08)', borderRadius: 3 }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
                <div style={{ height: 13, width: '95%', background: 'var(--fg-08)', borderRadius: 3 }} />
                <div style={{ height: 13, width: '88%', background: 'var(--fg-08)', borderRadius: 3 }} />
                <div style={{ height: 13, width: '92%', background: 'var(--fg-08)', borderRadius: 3 }} />
                <div style={{ height: 13, width: '60%', background: 'var(--fg-08)', borderRadius: 3 }} />
              </div>

              <div style={{ height: 1, background: 'var(--fg-08)', margin: '0 0 16px' }} />

              <div style={{ height: 12, width: '40%', background: 'var(--fg-08)', borderRadius: 3, marginBottom: 14 }} />

              <div style={{ width: '100%', height: 44, background: 'var(--fg-08)', borderRadius: 10 }} />
            </>
          )}
        </div>
      </>
    )
  }

  function renderPostWall() {
    // Only the on-screen card mounts the full post wall (posts list + the
    // MentionInput composers, each of which carries state + block/mute
    // subscriptions). Off-screen windowed cards render a light placeholder that
    // preserves the panel's size, so swiping a tall 1-col wall stays cheap. The
    // composer mounts when the card becomes active (which is also when its data
    // loads) and unmounts when you swipe away.
    if (!isActive) {
      return (
        <>
          <div style={{ flexShrink: 0, paddingTop: 'max(14px, env(safe-area-inset-top))', padding: '14px 16px 12px', borderBottom: '1px solid var(--fg-08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--fg-40)' }}>Wall</span>
          </div>
          <div style={{ flex: 1 }} />
        </>
      )
    }
    // Guest mode: the post wall is the one visibly locked panel — the social
    // life of the event is the teaser. Everything else stays browsable.
    if (!user) {
      return (
        <>
          <div style={{ flexShrink: 0, paddingTop: 'max(14px, env(safe-area-inset-top))', padding: '14px 16px 12px', borderBottom: '1px solid var(--fg-08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--fg-40)' }}>Wall</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', gap: 10, textAlign: 'center' }}>
            <p style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontWeight: 900, fontSize: 22, color: 'var(--fg)', lineHeight: 1.2 }}>
              The wall behind this show
            </p>
            <p style={{ margin: '0 0 8px', fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-55)', lineHeight: 1.5 }}>
              Notes, hype, and who's going live here.
            </p>
            <button
              onClick={() => requireAuth('Sign up to get on the wall')}
              style={{ padding: '12px 28px', borderRadius: 12, border: 'none', background: '#A855F7', color: '#fff', fontFamily: '"Space Grotesk", sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
            >
              Sign up free
            </button>
          </div>
        </>
      )
    }
    return (
      <>
        <div style={{ flexShrink: 0, paddingTop: 'max(14px, env(safe-area-inset-top))', padding: '14px 16px 12px', borderBottom: '1px solid var(--fg-08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--fg-40)' }}>Wall</span>
          <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, color: 'var(--fg-30)', letterSpacing: '0.04em' }}>swipe → to loop</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {posts.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
              <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-25)' }}>No notes yet. Be the first.</p>
            </div>
          ) : (() => {
            const renderPostRow = (post: WallPost, isReply = false, topLevelParentId?: string) => {
              const avatarSize = isReply ? 20 : 26
              const half = avatarSize / 2
              const isDeleted = !!post.deleted_at
              return (
                <div key={post.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  {/* Diamond avatar */}
                  {post.profiles?.avatar_diamond_url || post.profiles?.avatar_url ? (
                    <div style={{ width: avatarSize, height: avatarSize, clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                      <img src={post.profiles.avatar_diamond_url ?? post.profiles.avatar_url ?? ''} aria-hidden draggable={false}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(10px) brightness(0.7)', transform: 'scale(1.3)', pointerEvents: 'none' }} />
                      <img src={post.profiles.avatar_diamond_url ?? post.profiles.avatar_url ?? ''} alt={post.profiles.username ?? 'avatar'} draggable={false}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} />
                    </div>
                  ) : (
                    <svg width={avatarSize} height={avatarSize} viewBox={`0 0 ${avatarSize} ${avatarSize}`} fill="none" style={{ flexShrink: 0, display: 'block' }}>
                      <polygon points={`${half},1 ${avatarSize - 1},${half} ${half},${avatarSize - 1} 1,${half}`} fill="var(--fg-15)" stroke="var(--fg-25)" strokeWidth="1" />
                      <text x={half} y={half + 3} textAnchor="middle" fontFamily='"Space Grotesk", sans-serif' fontSize={avatarSize * 0.35} fill="var(--fg-40)">
                        {(post.profiles?.username ?? post.user_id).slice(0, 1).toUpperCase()}
                      </text>
                    </svg>
                  )}
                  <div style={{ flex: 1, minWidth: 0, paddingTop: 4 }}>
                    {/* Line 1: @username + body + timestamp */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 0, marginBottom: 5 }}>
                      <div style={{ flex: 1, minWidth: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, lineHeight: 1.45, color: 'var(--fg-80)' }}>
                        <span style={{ color: 'var(--fg-55)', fontWeight: 700, marginRight: 4 }}>@{post.profiles?.username ?? post.user_id.slice(0, 6)}</span>
                        {post.is_venue_post && !isDeleted && (
                          <span style={{ padding: '1px 5px', borderRadius: 8, background: event.color2 + '33', fontFamily: '"Space Grotesk", sans-serif', fontSize: 8, fontWeight: 700, color: event.color2, textTransform: 'uppercase', marginRight: 4 }}>venue</span>
                        )}
                        {isDeleted
                          ? <span style={{ color: 'var(--fg-25)', fontStyle: 'italic' }}>[deleted]</span>
                          : post.body}
                        {!isDeleted && post.media_url && post.media_type === 'gif' && (
                          <div style={{ marginTop: 4 }}>
                            <GifMessage url={post.media_url} width={post.media_width} height={post.media_height} maxWidth={160} />
                          </div>
                        )}
                      </div>
                      <span style={{ flexShrink: 0, marginLeft: 8, fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, color: 'var(--fg-25)', whiteSpace: 'nowrap', alignSelf: 'flex-start', paddingTop: 1 }}>{timeAgo(post.created_at)}</span>
                    </div>
                    {/* Line 2: like / reply / delete (hidden on tombstones) */}
                    {!isDeleted && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button onClick={() => togglePostLike(post.id)} style={{ display: 'flex', alignItems: 'center', gap: 3, background: 'none', border: 'none', padding: 0, cursor: user ? 'pointer' : 'default', color: likedPostIds.has(post.id) ? event.color2 : 'var(--fg-25)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11 }}>
                          <svg width="10" height="9" viewBox="0 0 24 22" fill={likedPostIds.has(post.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 21C12 21 2 13.5 2 7a5 5 0 0 1 10 0 5 5 0 0 1 10 0c0 6.5-10 14-10 14z" />
                          </svg>
                          {post.like_count > 0 && post.like_count}
                        </button>
                        {!isDeleted && user && (
                          <button
                            onClick={() => {
                              const targetParentId = topLevelParentId ?? post.id
                              if (replyingTo === targetParentId && replyContext === post.id) {
                                setReplyingTo(null)
                                setReplyContext(null)
                                setReplyText('')
                              } else {
                                setReplyingTo(targetParentId)
                                setReplyContext(post.id)
                                if (isReply && post.profiles?.username) {
                                  setReplyText(`@${post.profiles.username} `)
                                } else {
                                  setReplyText('')
                                }
                              }
                            }}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'var(--fg-40)' }}
                          >
                            reply
                          </button>
                        )}
                        {user && post.user_id !== user.id && (
                          <button
                            onClick={() => setReportingPost({ id: post.id, userId: post.user_id })}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'var(--fg-40)' }}
                          >
                            report
                          </button>
                        )}
                        {user && (post.user_id === user.id || isAdmin) && (
                          <button
                            onClick={() => deletePost(post.id)}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'var(--fg-40)' }}
                          >
                            delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            }

            const renderReplyInput = (targetParentId: string, _contextPostId: string, placeholderUsername: string) => (
              <div style={{ marginTop: 8, paddingLeft: 34, display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                <MentionInput
                  value={replyText}
                  onChange={setReplyText}
                  onSubmit={() => submitReply(targetParentId)}
                  placeholder={`reply to @${placeholderUsername}…`}
                  maxLength={280}
                  autoFocus
                />
                <button onClick={() => submitReply(targetParentId)} disabled={!replyText.trim() || postLoading} style={{ flexShrink: 0, width: 30, height: 30, borderRadius: 7, background: replyText.trim() ? event.color2 : 'var(--fg-15)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: replyText.trim() ? 'pointer' : 'default' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                </button>
                <button onClick={() => { setReplyingTo(null); setReplyContext(null); setReplyText('') }} style={{ flexShrink: 0, background: 'none', border: 'none', padding: '0 2px', cursor: 'pointer', fontFamily: '"Space Grotesk", sans-serif', fontSize: 11, color: 'var(--fg-40)' }}>
                  cancel
                </button>
              </div>
            )

            return groupPostsWithReplies(posts).map(post => (
              <div key={post.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--fg-08)' }}>
                {renderPostRow(post)}
                {replyContext === post.id && renderReplyInput(post.id, post.id, post.profiles?.username ?? post.user_id.slice(0, 6))}
                {(post.replies.length > 0 || (replyingTo === post.id && replyContext !== post.id)) && (
                  <div style={{ marginTop: 8, paddingLeft: 34, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {post.replies.map(reply => (
                      <div key={reply.id}>
                        {renderPostRow(reply, true, post.id)}
                        {replyContext === reply.id && renderReplyInput(post.id, reply.id, reply.profiles?.username ?? reply.user_id.slice(0, 6))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          })()}
        </div>

        <div style={{ flexShrink: 0, borderTop: '1px solid var(--fg-08)', padding: '8px 12px', paddingBottom: 'max(8px, env(safe-area-inset-bottom))', background: 'var(--bg)', position: 'relative' }}>
          {user ? (
            <>
              {/* Pending GIF preview */}
              {pendingGif && (
                <div style={{ marginBottom: 6, position: 'relative', display: 'inline-block' }}>
                  <GifMessage url={pendingGif.url} width={pendingGif.width} height={pendingGif.height} maxWidth={100} />
                  <button
                    onClick={() => setPendingGif(null)}
                    style={{ position: 'absolute', top: -5, right: -5, width: 16, height: 16, borderRadius: '50%', background: 'var(--fg-55)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bg)', fontSize: 10, fontWeight: 700 }}
                  >×</button>
                </div>
              )}
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                {/* GIF button */}
                <button
                  onClick={() => setGifPickerOpen(v => !v)}
                  style={{ flexShrink: 0, background: gifPickerOpen ? event.color2 : 'var(--fg-08)', border: '1px solid var(--fg-15)', borderRadius: 6, padding: '0 6px', height: 36, cursor: 'pointer', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.04em', color: gifPickerOpen ? '#fff' : 'var(--fg-55)' }}
                  aria-label="GIF"
                >GIF</button>
                <MentionInput
                  value={newPostText}
                  onChange={(v: string) => { setNewPostText(v); if (postError) setPostError(null) }}
                  onSubmit={submitPost}
                  placeholder="leave a note on the wall…"
                  maxLength={280}
                />
                <button onClick={submitPost} disabled={(!newPostText.trim() && !pendingGif) || postLoading} style={{ flexShrink: 0, width: 36, height: 36, borderRadius: 8, background: (newPostText.trim() || pendingGif) ? event.color2 : 'var(--fg-15)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: (newPostText.trim() || pendingGif) ? 'pointer' : 'default' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
              {postError && (
                <p style={{ margin: '6px 2px 0', color: 'var(--sold-out)', fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, lineHeight: 1.4 }}>{postError}</p>
              )}
              {/* GIF picker for wall posts */}
              <GifPicker
                open={gifPickerOpen}
                onSelect={(gif, q) => { setPendingGif(gif); setPendingGifQuery(q); setGifPickerOpen(false) }}
                onClose={() => setGifPickerOpen(false)}
              />
            </>
          ) : (
            <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-30)', textAlign: 'center', padding: '2px 0' }}>Sign in to leave a note</p>
          )}
        </div>
      </>
    )
  }
}
