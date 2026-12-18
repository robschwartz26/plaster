import { useRef, useState, useEffect, useLayoutEffect, useCallback, useMemo } from 'react'
import { type WallEvent } from '@/types/event'
import { PosterCard } from './PosterCard'
import { DatePoster } from './DatePoster'
import { DateIndicator, type EventInfo } from './DateIndicator'
import { eventLocalDate } from '@/lib/dates'
import { reportTourAction } from '@/lib/tourBus'

type WallItem =
  | { type: 'poster'; event: WallEvent; eventIdx: number }
  | { type: 'date-poster'; date: string }

const GAP = 2 // px — only used in 2-5 col grid

function groupByDay(events: WallEvent[]): Map<string, WallEvent[]> {
  const map = new Map<string, WallEvent[]>()
  for (const e of events) {
    const day = eventLocalDate(e.starts_at)
    const list = map.get(day) ?? []
    list.push(e)
    map.set(day, list)
  }
  return map
}

function uniqueDays(events: WallEvent[]): string[] {
  return [...new Set(events.map((e) => eventLocalDate(e.starts_at)))].sort()
}

interface Props {
  events: WallEvent[]
  activeFilter: string
  searchQuery?: string
  today: string
  likedIds: Set<string>
  onDayChange: (day: string) => void
  onLike: (eventId: string) => void
  onVenueTap?: (venueId: string) => void
  isAdminMode?: boolean
  onEventSaved?: (eventId: string, newPosterUrl?: string) => void
  prevUrlMap?: Record<string, string>
  onUndoCrop?: (eventId: string) => void
  onConfirmCrop?: (eventId: string) => void
  onActiveCategoryChange?: (category: string | null) => void
  openEventId?: string | null
  onOpenEventHandled?: () => void
  enableDesktopNav?: boolean
  onNearEnd?: () => void
  /** Right-aligned control for the date bar (the wall's calendar). */
  dateRightSlot?: React.ReactNode
  /** Tapping the date blocks opens the wall's calendar. */
  onDateTap?: () => void
  maxCols?: number // user pref: default AND ceiling for zoom-out (3-5)
}

// Mount-window half-width, in walled items. 1-col: a dozen screens each way.
// Multi-col: 40 rows each way -- many screens even at 5 across, so a fast
// fling never outruns it between frames. Always a whole number of rows.
// Tolerance (fraction of a poster/row) when turning scrollTop into an index;
// see computeActiveDay. ~1% of a screen: far above pixel rounding, far below
// anything a person would call "between posters".
const SNAP_EPS = 0.01

// How far out (days) the wall on screen must be before back-to-top appears.
const BACK_TO_TOP_DAYS = 7

function windowRadius(cols: number) { return cols === 1 ? 12 : 40 * cols }

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

export function PosterGrid({ events, activeFilter, searchQuery = '', today, likedIds, onDayChange, onLike, onVenueTap, isAdminMode, onEventSaved, prevUrlMap, onUndoCrop, onConfirmCrop, onActiveCategoryChange, openEventId, onOpenEventHandled, enableDesktopNav, onNearEnd, dateRightSlot, onDateTap, maxCols = 5 }: Props) {
  const [cols, setCols] = useState(maxCols)
  // Tour freezes vertical scroll during anchored single-poster steps.
  const [scrollLocked, setScrollLocked] = useState(false)
  // Ref so the []-dep touch/wheel handlers always clamp to the current pref
  const maxColsRef = useRef(maxCols)
  useEffect(() => {
    maxColsRef.current = maxCols
    // Snap to the newly chosen size (not just clamp) — tapping "5 across"
    // with the prefs sheet open should visibly reflow the wall behind it.
    setCols(maxCols)
  }, [maxCols])
  const [activeDay, setActiveDay] = useState<string>(today)
  // Back-to-top shows whenever the wall on screen is a week or more out --
  // by date, not by scroll distance or a stillness timer, so it is already
  // there when a trending tap or a profile link drops you on a February show.
  // activeDay is the date of the top row (grid) or the poster (1-col), kept
  // current by computeActiveDay. Both dates are YYYY-MM-DD.
  const showBackToTop = (Date.parse(activeDay) - Date.parse(today)) / 86_400_000 >= BACK_TO_TOP_DAYS
  const activeDayRef = useRef(activeDay)
  useEffect(() => { activeDayRef.current = activeDay }, [activeDay])
  const [activeEventIdx, setActiveEventIdx] = useState(0)
  // Walled index at the top of the viewport, kept current on scroll — used to
  // re-anchor scroll when the column count changes (zoom) so the content stays put.
  const anchorWalledIdxRef = useRef(0)
  const [atDatePoster, setAtDatePoster] = useState<{ month: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  // Resting 1-col panel (0=poster, 1=info, 2=wall) — STATE, not a ref, so every
  // card re-renders pre-positioned on it and an incoming card never flashes its
  // poster. A card reports a settled swipe via onPanelSettled → setRestingPanel.
  // Per-instance state, so a second PosterGrid (e.g. StaffPreview) is independent
  // and a remount resets to poster automatically.
  const [restingPanel, setRestingPanel] = useState<0 | 1 | 2>(0)
  const scrollEndFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Near-end infinite-load trigger — kept in refs so the stable scroll handler reads
  // them fresh without re-registering. Cooldown throttles onNearEnd to ~2/sec.
  const onNearEndRef = useRef(onNearEnd)
  onNearEndRef.current = onNearEnd
  const nearEndCooldownRef = useRef(0)
  const colsRef = useRef(cols)
  colsRef.current = cols // always current — no stale closure on the listener
  const pinchRef = useRef<{
    active: boolean
    startDist: number
    startCols: number
    reportedCols: number // last col count we emitted a tour signal for (this gesture)
    peekImg: HTMLImageElement | null
    peeking: boolean
  }>({ active: false, startDist: 0, startCols: 2, reportedCols: 2, peekImg: null, peeking: false })

  const days = useMemo(() => uniqueDays(events), [events])
  const grouped = useMemo(() => groupByDay(events), [events])

  const allEvents = useMemo(
    () => days.flatMap((day) => grouped.get(day) ?? []),
    [days, grouped],
  )

  const eventDayMap = useMemo(() => {
    const m = new Map<string, string>()
    for (const day of days) {
      for (const ev of grouped.get(day) ?? []) m.set(ev.id, day)
    }
    return m
  }, [days, grouped])

  // Reset activeDay to days[0] when the filtered event set changes (filter chip change,
  // initial load, or scroll back to top where days[0] is already activeDay).
  useEffect(() => {
    if (days.length === 0) return
    if (!days.includes(activeDay)) setActiveDay(days[0])
  }, [days]) // eslint-disable-line react-hooks/exhaustive-deps

  const walledItems = useMemo<WallItem[]>(() => {
    const items: WallItem[] = []
    allEvents.forEach((event, i) => {
      const currDate = eventLocalDate(event.starts_at)
      const prevDate = i > 0 ? eventLocalDate(allEvents[i - 1].starts_at) : null
      if (prevDate && prevDate !== currDate) {
        items.push({ type: 'date-poster', date: currDate })
      }
      items.push({ type: 'poster', event, eventIdx: i })
    })
    return items
  }, [allEvents])

  // walledItems index → allEvents index (nearest poster at or before that position)
  const walledIdxToEventIdx = useMemo(() => {
    const result: number[] = []
    let last = 0
    for (const item of walledItems) {
      if (item.type === 'poster') last = item.eventIdx
      result.push(last)
    }
    return result
  }, [walledItems])

  // event id → walledItems index (for scroll-to on double-tap / openEventId)
  const eventIdToWalledIdx = useMemo(() => {
    const m = new Map<string, number>()
    walledItems.forEach((item, wi) => {
      if (item.type === 'poster') m.set(item.event.id, wi)
    })
    return m
  }, [walledItems])

  // ── Mount window ──────────────────────────────────────────────────────
  // The wall holds every loaded event, but only the posters near the viewport
  // are mounted; spacers stand in for the rest at their exact height. Every
  // card is 2:3 and every 1-col card is one screen tall, so the full wall's
  // geometry is known without mounting it -- which means scrollTop keeps its
  // meaning for the WHOLE list, and the index arithmetic below (scroll-to on
  // double-tap and deep links, zoom re-anchoring, the active-day read) works
  // unchanged. Nothing ever has to be re-anchored when the window moves.
  //
  // Before this the wall mounted everything from the top down to wherever you
  // were: a trending link to a show 1,034 posters out built all 1,034 (each
  // loading its image and sampling its backdrop) -- 5.4s on a desktop -- to
  // show one of them, and kept them all mounted for the rest of the session.
  const [winCenter, setWinCenter] = useState(0)
  const winCenterRef = useRef(0)
  const moveWindow = useCallback((center: number) => {
    winCenterRef.current = center
    setWinCenter(center)
  }, [])
  // Container size, EXACT. clientWidth/clientHeight are rounded to whole
  // pixels, and the error compounds per row: on a 405.45px-wide wall the
  // rounded width put 2-col rows 0.35px apart from the real ones, ~28px off
  // across a window, so posters visibly hopped when the window moved. The
  // observer's content box is fractional, and its first callback delivers the
  // initial size. Read by the scroll math below through sizeRef.
  const [gridWidth, setGridWidth] = useState(0)
  const sizeRef = useRef({ w: 0, h: 0 })
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      sizeRef.current = { w: entry.contentRect.width, h: entry.contentRect.height }
      setGridWidth(entry.contentRect.width)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const per = cols === 1 ? 1 : cols
  const winRadius = windowRadius(cols)
  const winStart = Math.max(0,
    (Math.floor(clamp(winCenter, 0, Math.max(0, walledItems.length - 1)) / per) - winRadius / per) * per)
  const winEnd = Math.min(walledItems.length, winStart + 2 * winRadius + per)
  const rowH = gridWidth > 0 ? ((gridWidth - GAP * (cols - 1)) / cols) * 1.5 + GAP : 0
  const rowsBelow = Math.ceil(walledItems.length / per) - Math.ceil(winEnd / per)

  // ── Pinch → column count at all col counts + peek zoom at 1-col ───────
  // Registered once ([] deps). colsRef.current always reflects latest cols.
  // Spreading (ratio < 1) → fewer cols or peek zoom if already at 1.
  // Pinching in (ratio > 1) → more cols; cancels any active peek zoom.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) return
      e.preventDefault()
      const t0 = e.touches[0], t1 = e.touches[1]
      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY)
      const currentCols = colsRef.current

      // In 1-col mode, grab the visible card's img for potential peek zoom
      let peekImg: HTMLImageElement | null = null
      if (currentCols === 1) {
        // By position, not el.children[index]: the 1-col list is a mount
        // window behind a spacer, so child N is not walled item N.
        const centerY = el.getBoundingClientRect().top + el.clientHeight / 2
        const card = Array.from(el.children).find(c => {
          const r = c.getBoundingClientRect()
          return c.getAttribute('aria-hidden') === null && r.top <= centerY && r.bottom > centerY
        }) as HTMLElement | undefined
        peekImg = card?.querySelector('img') ?? null
        if (peekImg) {
          const rect = peekImg.getBoundingClientRect()
          const midX = (t0.clientX + t1.clientX) / 2
          const midY = (t0.clientY + t1.clientY) / 2
          peekImg.style.transformOrigin =
            `${((midX - rect.left) / rect.width) * 100}% ${((midY - rect.top) / rect.height) * 100}%`
          peekImg.style.transition = 'none'
        }
      }

      pinchRef.current = { active: true, startDist: dist, startCols: currentCols, reportedCols: currentCols, peekImg, peeking: false }
    }

    const onTouchMove = (e: TouchEvent) => {
      const p = pinchRef.current
      if (!p.active || e.touches.length < 2) return
      e.preventDefault()
      const t0 = e.touches[0], t1 = e.touches[1]
      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY)
      // ratio > 1: pinching in (more cols). ratio < 1: spreading (fewer cols / peek)
      const ratio = p.startDist / dist
      const newCols = clamp(Math.round(p.startCols * ratio), 1, maxColsRef.current)

      if (newCols !== p.startCols) {
        // Col change — cancel peek zoom and drop the stale img ref
        if (p.peekImg) {
          if (p.peeking) {
            p.peekImg.style.transition = 'transform 0.2s ease'
            p.peekImg.style.transform = 'scale(1)'
          }
          p.peekImg = null
          p.peeking = false
        }
        setCols(newCols)
        // Emit tour signals ONLY on a genuine column transition. Guarding against
        // startCols (frozen at gesture start) instead of the last reported value
        // meant that once a pinch reached max/min cols, every subsequent touchmove
        // re-fired the destination signal (dozens/sec), marching the tour through
        // multiple steps and ending it. Guard against the last reported cols.
        if (newCols !== p.reportedCols) {
          p.reportedCols = newCols
          reportTourAction('pinch')
          // Destination signals for tutorial steps that require a COMPLETED zoom.
          if (newCols === 1) reportTourAction('pinch-1col')
          if (newCols === maxColsRef.current) reportTourAction('pinch-grid')
        }
      } else if (p.startCols === 1 && p.peekImg) {
        // Still at 1-col — peek zoom on the active poster
        const scale = Math.min(3, Math.max(1, dist / p.startDist))
        p.peekImg.style.transform = `scale(${scale})`
        p.peeking = scale > 1
      }
    }

    const onTouchEnd = () => {
      const p = pinchRef.current
      if (p.peekImg && p.peeking) {
        p.peekImg.style.transition = 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)'
        p.peekImg.style.transform = 'scale(1)'
      }
      pinchRef.current = { ...pinchRef.current, active: false, peeking: false, peekImg: null }
    }

    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove',  onTouchMove,  { passive: false })
    el.addEventListener('touchend',   onTouchEnd)
    el.addEventListener('touchcancel', onTouchEnd)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove',  onTouchMove)
      el.removeEventListener('touchend',   onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Ctrl+scroll simulates pinch on desktop ─────────────────────────
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      const next = clamp(colsRef.current + (e.deltaY > 0 ? 1 : -1), 1, maxColsRef.current)
      if (next === colsRef.current) return
      setCols(next)
      reportTourAction('pinch')
      // Destination signals — see the touch-pinch handler above.
      if (next === 1) reportTourAction('pinch-1col')
      if (next === maxColsRef.current) reportTourAction('pinch-grid')
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // ── Data refs — synced each render so stable callbacks always see fresh values ──
  // computeActiveDay and handleScroll read exclusively from these refs,
  // which lets both be useCallback([]) — stable forever, never causing
  // the scroll listener effect to re-register mid-scroll.
  const walledItemsRef = useRef(walledItems)
  const walledIdxToEventIdxRef = useRef(walledIdxToEventIdx)
  const allEventsRef = useRef(allEvents)
  const eventDayMapRef = useRef(eventDayMap)
  const daysRef = useRef(days)
  const eventIdToIdxRef = useRef<Map<string, number>>(new Map())
  useEffect(() => {
    walledItemsRef.current = walledItems
    walledIdxToEventIdxRef.current = walledIdxToEventIdx
    allEventsRef.current = allEvents
    eventDayMapRef.current = eventDayMap
    daysRef.current = days
    const m = new Map<string, number>()
    allEvents.forEach((e, i) => m.set(e.id, i))
    eventIdToIdxRef.current = m
  }, [walledItems, walledIdxToEventIdx, allEvents, eventDayMap, days])

  // ── Active state from scroll position (day + 1-col poster + zoom anchor) ──
  // The single source of truth for everything derived from scroll position. It
  // reads container.scrollTop directly, so it's correct whenever it runs. It is
  // driven by a requestAnimationFrame loop (see below) rather than scroll events
  // because iOS WebKit throttles/drops scroll events — and IntersectionObserver
  // callbacks — during momentum, but never rAF. Empty deps; reads only refs.
  const computeActiveDay = useCallback(() => {
    const container = containerRef.current
    const walledItems = walledItemsRef.current
    if (!container || walledItems.length === 0) return
    const cols = colsRef.current
    const { scrollTop } = container
    const clientHeight = sizeRef.current.h || container.clientHeight
    const clientWidth = sizeRef.current.w || container.clientWidth

    if (cols === 1) {
      // +SNAP_EPS: the browser quantizes scrollTop to device pixels, so resting
      // exactly on poster N can read as N - 0.0005 (Android, dpr 2.625) and a
      // bare floor named poster N-1. That poster then never became active, so
      // it ignored the shared panel and a touch snapped it to a stale one.
      const wi = clamp(Math.floor(scrollTop / clientHeight + SNAP_EPS), 0, walledItems.length - 1)
      anchorWalledIdxRef.current = wi
      if (Math.abs(wi - winCenterRef.current) > windowRadius(1) / 3) moveWindow(wi)
      const item = walledItems[wi]
      if (item?.type === 'date-poster') {
        setAtDatePoster({ month: parseInt(item.date.split('-')[1], 10) })
        if (item.date !== activeDayRef.current) { setActiveDay(item.date); onDayChange(item.date) }
      } else {
        setAtDatePoster(null)
        const eidx = walledIdxToEventIdxRef.current[wi] ?? 0
        setActiveEventIdx(eidx)
        const ev = allEventsRef.current[eidx]
        const day = ev ? (eventDayMapRef.current.get(ev.id) ?? daysRef.current[0]) : null
        if (day && day !== activeDayRef.current) { setActiveDay(day); onDayChange(day) }
      }
      return
    }

    // Multi-col: the day of the row at the top of the viewport.
    const cellWidth = (clientWidth - GAP * (cols - 1)) / cols
    const rowHeight = cellWidth * 1.5 + GAP
    const totalRows = Math.ceil(walledItems.length / cols)
    const topRow = clamp(Math.floor(scrollTop / rowHeight + SNAP_EPS), 0, totalRows - 1)
    anchorWalledIdxRef.current = clamp(topRow * cols, 0, walledItems.length - 1)
    if (Math.abs(anchorWalledIdxRef.current - winCenterRef.current) > windowRadius(cols) / 3) {
      moveWindow(anchorWalledIdxRef.current)
    }
    const rowItems = walledItems.slice(topRow * cols, topRow * cols + cols)
    const day = rowItems
      .filter((it): it is Extract<WallItem, { type: 'poster' }> => it.type === 'poster')
      .map(it => eventDayMapRef.current.get(it.event.id))
      .find((d): d is string => !!d)
    if (day && day !== activeDayRef.current) { setActiveDay(day); onDayChange(day) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Scroll → active day + 1-col-specific state ────────────────────
  // Empty deps — stable forever. Reads layout data from refs.
  const handleScroll = useCallback(() => {
    const container = containerRef.current
    const walledItems = walledItemsRef.current
    if (!container || walledItems.length === 0) return

    // Active day, 1-col poster, and the zoom anchor are all computed in
    // computeActiveDay (driven by the rAF loop below, which is reliable during
    // iOS momentum). This scroll-event call is just a bonus fast-path.
    computeActiveDay()

    // Fallback for browsers/OS versions where scrollend doesn't fire (iOS 17 and older).
    // Clears on every scroll event and re-sets, so it only fires once motion stops.
    if (scrollEndFallbackRef.current) clearTimeout(scrollEndFallbackRef.current)
    scrollEndFallbackRef.current = setTimeout(computeActiveDay, 150)

    // Near the bottom (within 3 viewports) → request the next window, throttled.
    const { scrollTop, clientHeight, scrollHeight } = container
    if (scrollTop + clientHeight > scrollHeight - 3 * clientHeight) {
      const now = Date.now()
      if (now - nearEndCooldownRef.current > 500) {
        nearEndCooldownRef.current = now
        onNearEndRef.current?.()
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sync activeDay on mount and when layout/events change ─────────
  // Deferred by one rAF + 150ms: lets the new grid layout paint and
  // inertial scroll settle before reading scrollTop. If cols changes
  // again within the window the previous raf/timeout are cancelled.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null
    const raf = requestAnimationFrame(() => { t = setTimeout(computeActiveDay, 150) })
    return () => { cancelAnimationFrame(raf); if (t !== null) clearTimeout(t) }
  }, [cols, walledItems.length, allEvents.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // Registers once on mount, removes only on unmount — never mid-scroll.
  // Safe because handleScroll and computeActiveDay are both stable (empty deps).
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.addEventListener('scroll', handleScroll, { passive: true })
    el.addEventListener('scrollend', computeActiveDay)
    return () => {
      el.removeEventListener('scroll', handleScroll)
      el.removeEventListener('scrollend', computeActiveDay)
      if (scrollEndFallbackRef.current) clearTimeout(scrollEndFallbackRef.current)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── rAF-driven scroll tracking (the reliable-on-iOS mechanism) ────
  // iOS WebKit throttles/drops BOTH scroll events and IntersectionObserver
  // callbacks during momentum scrolling — that is what froze the date bar and
  // fed a stale scroll position into the zoom re-anchor. requestAnimationFrame
  // is NOT throttled during momentum, so we poll scrollTop each frame while
  // scrolling and recompute everything (computeActiveDay). The loop starts on
  // any interaction and stops itself once scrolling settles, so it's idle-cheap.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let raf = 0, lastTop = -1, still = 0, running = false

    const tick = () => {
      const top = container.scrollTop
      if (top !== lastTop) { lastTop = top; still = 0; computeActiveDay() }
      else if (++still > 6) { running = false; return } // ~100ms of stillness → stop
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (running) return
      running = true; still = 0; lastTop = -1
      raf = requestAnimationFrame(tick)
    }

    container.addEventListener('scroll', start, { passive: true })
    container.addEventListener('touchstart', start, { passive: true })
    container.addEventListener('touchmove', start, { passive: true })
    container.addEventListener('wheel', start, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      container.removeEventListener('scroll', start)
      container.removeEventListener('touchstart', start)
      container.removeEventListener('touchmove', start)
      container.removeEventListener('wheel', start)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Safety net: if the filtered set shrinks below the current index (e.g. a
  // filter applied while in 1-col), clamp so the date bar never falls back to
  // stale date-mode because allEvents[activeEventIdx] went undefined. The
  // observer then re-fires on the reset scroll and lands on the real poster.
  useEffect(() => {
    if (allEvents.length > 0 && activeEventIdx >= allEvents.length) {
      setActiveEventIdx(allEvents.length - 1)
    }
  }, [allEvents.length, activeEventIdx])

  // ── Double-tap (2-5 col): zoom to 1-col centered on tapped card ───────
  const pendingScrollIdxRef = useRef<number | null>(null)
  // Bumped with every new scroll target, so the scroll-to effect also runs
  // when the wall is ALREADY in 1-col (cols does not change, so keying it on
  // cols alone left a deep link arriving in 1-col unscrolled).
  const [scrollTick, setScrollTick] = useState(0)

  function handleDoubleTap(event: WallEvent) {
    const wi = eventIdToWalledIdx.get(event.id)
    if (wi === undefined) return
    pendingScrollIdxRef.current = wi
    moveWindow(wi)
    setScrollTick(t => t + 1)
    setCols(1)
  }

  // Open a specific event in 1-col mode (e.g. tapped from Map panel).
  useEffect(() => {
    if (!openEventId || walledItems.length === 0) return
    const wi = eventIdToWalledIdx.get(openEventId)
    if (wi === undefined) {
      // Target isn't on the wall (e.g. its show already ended and aged off) —
      // clear the deep-link instead of leaving stale nav state behind.
      onOpenEventHandled?.()
      return
    }
    pendingScrollIdxRef.current = wi
    moveWindow(wi)
    setScrollTick(t => t + 1)
    setCols(1)
    onOpenEventHandled?.()
  }, [openEventId, walledItems]) // eslint-disable-line react-hooks/exhaustive-deps

  // Interactive tour: let the tour force the wall back to the multi-column grid so its
  // step state can't drift from the app's view (e.g. after a pinch-to-1-col), and
  // freeze vertical scroll during anchored single-poster steps so the user can't
  // scroll off the poster the step is highlighting.
  useEffect(() => {
    const onCmd = (e: Event) => {
      const cmd = (e as CustomEvent).detail?.cmd
      if (cmd === 'reset-grid') setCols(maxColsRef.current)
      else if (cmd === 'grid-1col') setCols(1) // guest tutorial: open zoomed into one poster
      else if (cmd === 'lock-scroll') setScrollLocked(true)
      else if (cmd === 'unlock-scroll') setScrollLocked(false)
    }
    window.addEventListener('plaster-tour-cmd', onCmd)
    return () => window.removeEventListener('plaster-tour-cmd', onCmd)
  }, [])

  // Clear 1-col-only state when leaving 1-col view.
  useEffect(() => {
    if (cols !== 1) {
      setAtDatePoster(null)
      setActiveEventIdx(0) // reset — only meaningful in 1-col
      setRestingPanel(0) // zoom-out resets panel persistence to poster
    }
  }, [cols])

  // Filtering now genuinely shrinks the event list (chips remove cards rather
  // than fading them), so a stale scrollTop can land mid-wall or past the end.
  // Reset to the top whenever the filter or search query changes. Skipped while
  // deep-linking (openEventId) so it doesn't fight the scroll-to-target.
  useEffect(() => {
    if (openEventId) return
    const el = containerRef.current
    // Window first: in 1-col, a jump that lands on a spacer has no snap point
    // there, and the browser snaps it to the nearest MOUNTED poster instead.
    // And jump on the next frame, once the re-centred window has rendered.
    moveWindow(0)
    if (el) {
      el.scrollTop = 0
      requestAnimationFrame(() => { el.scrollTop = 0 })
    }
  }, [activeFilter, searchQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  // After cols snaps to 1 and the DOM re-renders, scroll to the tapped card.
  // rAF ensures the 1-col card heights are painted before we set scrollTop.
  // activeEventIdx is synced here so DateIndicator has correct state before
  // handleScroll fires — prevents a stale-event flash on first 1-col render.
  useEffect(() => {
    if (cols !== 1 || pendingScrollIdxRef.current === null) return
    const idx = pendingScrollIdxRef.current
    pendingScrollIdxRef.current = null
    setActiveEventIdx(walledIdxToEventIdxRef.current[idx] ?? 0)
    const container = containerRef.current
    if (!container) return
    requestAnimationFrame(() => {
      // The wall's live height, not sizeRef: entering 1-col can change it, and
      // the ResizeObserver reports that after this frame. On Android a link to
      // poster ~400 landed one poster early, the small per-poster error
      // multiplied by the index.
      container.scrollTop = idx * (container.getBoundingClientRect().height || container.clientHeight)
      computeActiveDay() // update day/poster now — no scroll event is guaranteed
    })
  }, [cols, scrollTick]) // eslint-disable-line react-hooks/exhaustive-deps

  // Re-anchor scroll when the column count changes via zoom (pinch/wheel) so the
  // poster you were looking at stays in view. Skipped when a double-tap drives the
  // transition (that path scrolls to the tapped poster via pendingScrollIdxRef).
  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || pendingScrollIdxRef.current !== null) return
    const wi = clamp(anchorWalledIdxRef.current, 0, Math.max(0, walledItemsRef.current.length - 1))
    // Centre the window on the anchor before jumping to it (see the filter
    // reset above): a 5-col window is far wider than a 1-col one, so pinching
    // into 1-col could otherwise land on a spacer and be snapped elsewhere.
    moveWindow(wi)
    requestAnimationFrame(() => {
      const c = colsRef.current
      if (c === 1) { container.scrollTop = wi * (container.getBoundingClientRect().height || container.clientHeight) }
      else {
        const cellWidth = ((sizeRef.current.w || container.clientWidth) - GAP * (c - 1)) / c
        const rowHeight = cellWidth * 1.5 + GAP
        container.scrollTop = Math.floor(wi / c) * rowHeight
      }
      computeActiveDay() // sync the date bar to the re-anchored position immediately
    })
  }, [cols]) // eslint-disable-line react-hooks/exhaustive-deps

  // In 1-col snap mode, show the current poster's details in the date bar
  const eventInfo: EventInfo | null =
    cols === 1 && !atDatePoster && allEvents[activeEventIdx]
      ? {
          id: allEvents[activeEventIdx].id,
          title: allEvents[activeEventIdx].title,
          venue: allEvents[activeEventIdx].venue_name,
          venue_id: allEvents[activeEventIdx].venue_id,
          startsAt: allEvents[activeEventIdx].starts_at,
          likeCount: allEvents[activeEventIdx].like_count,
          viewCount: allEvents[activeEventIdx].view_count,
          soldOut: allEvents[activeEventIdx].sold_out ?? false,
        }
      : null

  // Notify parent of the active poster's category (1-col only; null otherwise)
  const onActiveCategoryChangeRef = useRef(onActiveCategoryChange)
  onActiveCategoryChangeRef.current = onActiveCategoryChange
  useEffect(() => {
    const category = cols === 1 ? (allEvents[activeEventIdx]?.category ?? null) : null
    onActiveCategoryChangeRef.current?.(category)
  }, [cols, activeEventIdx, allEvents])

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap: GAP,
    transition: 'grid-template-columns 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
  }

  return (
    <div className="relative flex flex-col flex-1 min-h-0">
      {/* Date indicator — sticky above scroll area */}
      <div className="shrink-0 z-10" style={{ background: 'var(--bg)' }}>
        <DateIndicator activeDay={activeDay} today={today} eventInfo={eventInfo} onVenueTap={onVenueTap} atDatePoster={atDatePoster} rightSlot={dateRightSlot} onDateTap={onDateTap} />
      </div>

      {/* Scroll container */}
      <div
        ref={containerRef}
        className="flex-1 scroll-momentum"
        style={{
          // Tour lock: freeze vertical scroll (horizontal panel swipes, handled
          // by PosterCard's own touch handlers, keep working).
          overflowY: scrollLocked ? 'hidden' : 'auto',
          overscrollBehavior: 'none',
          // 1-col: snap poster-by-poster. 2-5 col: free scroll.
          scrollSnapType: cols === 1 ? 'y mandatory' : 'none',
        }}
      >
        {cols === 1 ? (
          // ── 1-col ─────────────────────────────────────────────────
          // Cards are direct children of the scroll container.
          // height: 100% = the container's clientHeight exactly.
          // No grid wrapper — avoids the auto-height problem.
          <>
          {winStart > 0 && <div aria-hidden style={{ height: `${winStart * 100}%` }} />}
          {walledItems.slice(winStart, winEnd).map((item) => {
            if (item.type === 'date-poster') {
              return (
                <div key={`d-${item.date}`} data-date-id={item.date} style={{ height: '100%', flexShrink: 0, scrollSnapAlign: 'start' }}>
                  <DatePoster date={item.date} />
                </div>
              )
            }
            const { event, eventIdx } = item
            return (
              <PosterCard
                key={`p-${event.id}`}
                event={event}
                cols={1}
                activeFilter={activeFilter}
                isLiked={likedIds.has(event.id)}
                isActive={eventIdx === activeEventIdx}
                onLike={onLike}
                isAdminMode={isAdminMode}
                onEventSaved={onEventSaved}
                previousPosterUrl={prevUrlMap?.[event.id]}
                onUndoCrop={onUndoCrop ? () => onUndoCrop(event.id) : undefined}
                onConfirmCrop={onConfirmCrop ? () => onConfirmCrop(event.id) : undefined}
                enableDesktopNav={enableDesktopNav}
                restingPanel={restingPanel}
                onPanelSettled={setRestingPanel}
              />
            )
          })}
          {rowsBelow > 0 && <div aria-hidden style={{ height: `${rowsBelow * 100}%` }} />}
          </>
        ) : (
          // ── 2-5 col ───────────────────────────────────────────────
          <div style={gridStyle}>
            {winStart > 0 && rowH > 0 && (
              <div aria-hidden style={{ gridColumn: '1 / -1', height: (winStart / per) * rowH - GAP }} />
            )}
            {walledItems.slice(winStart, winEnd).map((item, i) => {
              const wi = winStart + i
              if (item.type === 'date-poster') {
                return <DatePoster key={`d-${item.date}`} date={item.date} transitionName={`d-${item.date}`} />
              }
              const { event } = item
              return (
                <PosterCard
                  key={`p-${event.id}`}
                  event={event}
                  cols={cols}
                  activeFilter={activeFilter}
                    isLiked={likedIds.has(event.id)}
                  onDoubleTap={handleDoubleTap}
                  onLike={onLike}
                  isAdminMode={isAdminMode}
                  onEventSaved={onEventSaved}
                  enableDesktopNav={enableDesktopNav}
                  transitionName={wi < 40 ? `p-${event.id}` : undefined}
                  dayKey={eventDayMap.get(event.id)}
                />
              )
            })}
            {rowsBelow > 0 && rowH > 0 && (
              <div aria-hidden style={{ gridColumn: '1 / -1', height: rowsBelow * rowH - GAP }} />
            )}
            <div style={{ gridColumn: '1 / -1', height: 'var(--nav-height)' }} />
          </div>
        )}
      </div>

      {/* Back to top — floats above the wall once scrolled a few screens down */}
      <button
        aria-label="Back to top"
        onClick={() => {
          const el = containerRef.current
          if (!el) return
          if (colsRef.current !== 1) { el.scrollTo({ top: 0, behavior: 'smooth' }); return }
          // 1-col: jump, don't glide -- from February that is a thousand
          // screens of snapping. Window first, then the jump on the next frame
          // (same reason as the filter reset: a spacer has no snap point).
          moveWindow(0)
          el.scrollTop = 0
          requestAnimationFrame(() => { el.scrollTop = 0 })
        }}
        style={{
          position: 'absolute',
          bottom: 'calc(var(--nav-height) + env(safe-area-inset-bottom) - 39px)',
          // 1-col: bottom-left -- the right edge holds the search discs and the
          // date pill there.
          ...(cols === 1 ? { left: 16 } : { right: 16 }),
          width: 36,
          height: 36,
          border: 'none',
          background: 'none',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.4))',
          cursor: 'pointer',
          zIndex: 20,
          opacity: showBackToTop ? 0.85 : 0,
          pointerEvents: showBackToTop ? 'auto' : 'none',
          // Pure fade, no vertical motion.
          transition: 'opacity 250ms ease',
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24">
          {/* Upward triangle — always the light color (#f0ece3) in both themes */}
          <path d="M12 4 L21 19.5 L3 19.5 Z" fill="#f0ece3" stroke="#f0ece3" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
