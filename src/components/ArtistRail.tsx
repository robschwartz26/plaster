import { useEffect, useRef, useState } from 'react'
import type { WallEvent } from '@/types/event'

// Fading paper-disc media rail on the 1-col poster face (focused view only). Music →
// Spotify/YouTube/Google; Comedy → YouTube/Google. Summons on arrival + on tap, fades
// after ~6s. Discs carry data-artist-rail so PosterCard's gesture guard ignores taps
// on them (no stolen swipe / double-tap-like). Universal search links only.

import { discsFor, queryFor, cleanTitle, actsFor, HREF, type Disc } from '@/lib/searchQuery'

export { hasRail } from '@/lib/searchQuery'

// Discs are always paper-and-ink, NOT theme-aware: a black disc on the dark night
// poster disappears, so we pin the day colors (cream paper #f0ece3 + ink #0c0b0b)
// in both themes.
const DISC_NAME: Record<Disc, string> = { spotify: 'Spotify', youtube: 'YouTube', google: 'Google' }
const PAPER = '#f0ece3'
const INK = '#0c0b0b'
const svgBase = { width: 17, height: 17, viewBox: '0 0 26 26', fill: 'none', stroke: INK, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const ICON: Record<Disc, React.ReactNode> = {
  youtube: (
    <svg {...svgBase}>
      <rect x="3.5" y="7" width="19" height="12" rx="3.6" strokeWidth="2" />
      <path d="M11 10.2 L16.6 13 L11 15.8 Z" fill={INK} stroke="none" />
    </svg>
  ),
  spotify: (
    <svg {...svgBase}>
      <circle cx="13" cy="13" r="9.6" strokeWidth="2" />
      <path d="M8 10.6 c3.6-1.05 7.2-0.6 10 1.05" strokeWidth="1.9" />
      <path d="M8.5 13.5 c2.95-0.85 5.9-0.45 8.3 0.95" strokeWidth="1.9" />
      <path d="M9 16.2 c2.35-0.65 4.7-0.35 6.7 0.8" strokeWidth="1.9" />
    </svg>
  ),
  google: (
    <svg {...svgBase}>
      <path d="M13 13 H21.4" strokeWidth="2.3" />
      <path d="M21.4 13 A8.4 8.4 0 1 1 18.9 7" strokeWidth="2.3" />
    </svg>
  ),
}

// ring: optional 1.5px ink outline for near-beige posters (default off — dialed later).
// tourAnchor: only the active 1-col card sets it, so the tour's discovery-bar
// step targets the ON-SCREEN rail (not the first of many mounted instances).
export function ArtistRail({ event, summon, ring = false, tourAnchor = false }: { event: WallEvent; summon: number; ring?: boolean; tourAnchor?: boolean }) {
  const [visible, setVisible] = useState(true)
  const [pinned, setPinned] = useState(false)
  // A shared bill: the Spotify/YouTube disc opens a picker of the acts instead
  // of searching one name. Which disc's picker is open, if any.
  const [picker, setPicker] = useState<Disc | null>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    // Hold the rail up while the picker is open; the 6s fade restarts on close.
    if (pinned || picker) { if (timer.current) clearTimeout(timer.current); setVisible(true); return }
    setVisible(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(false), 6000)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [summon, pinned, picker])

  // A tap anywhere outside the rail closes the picker.
  useEffect(() => {
    if (!picker) return
    const onDown = (e: PointerEvent) => {
      if (!railRef.current?.contains(e.target as Node)) setPicker(null)
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [picker])

  // Tour: keep the rail up (cancel the 6s auto-hide) while the discovery step
  // is on screen, then resume normal behavior when it moves on.
  useEffect(() => {
    const onCmd = (e: Event) => {
      const cmd = (e as CustomEvent).detail?.cmd
      if (cmd === 'rail-pin') { if (timer.current) clearTimeout(timer.current); setVisible(true); setPinned(true) }
      else if (cmd === 'rail-unpin') setPinned(false)
    }
    window.addEventListener('plaster-tour-cmd', onCmd)
    return () => window.removeEventListener('plaster-tour-cmd', onCmd)
  }, [])

  // Which discs, and what each one searches for, are decided per EVENT rather
  // than per category: a DJ night and a touring band are both 'Dance' or
  // 'Live Music', but only one of them is on Spotify. See lib/searchQuery.ts.
  const discs = discsFor(event)
  const label = cleanTitle(event)
  const acts = actsFor(event)
  if (discs.length === 0 || !label) return null
  const picks = (kind: Disc) => kind !== 'google' && acts.length >= 2

  return (
    <div ref={railRef} data-artist-rail {...(tourAnchor ? { 'data-tour': 'discovery' } : {})} style={{
      position: 'absolute', right: 8, bottom: 'calc(env(safe-area-inset-bottom) + 44px)',
      display: 'flex', flexDirection: 'column', gap: 10, zIndex: 8,
      pointerEvents: 'none', opacity: visible ? 1 : 0, transition: 'opacity 1.2s ease',
    }}>
      {picker && (
        <LineupPicker
          event={event}
          kind={picker}
          acts={acts}
          // Centred on the disc that opened it: discs are 36px with a 10px gap.
          centerY={discs.indexOf(picker) * 46 + 18}
          onPicked={() => setPicker(null)}
        />
      )}
      {discs.map(kind => (
        <a
          key={kind}
          data-artist-rail
          href={HREF[kind](queryFor(event, kind))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={picks(kind) ? `Choose an act to look up on ${DISC_NAME[kind]}` : `Look up ${label} on ${DISC_NAME[kind]}`}
          aria-expanded={picks(kind) ? picker === kind : undefined}
          onClick={picks(kind) ? (e => { e.preventDefault(); setPicker(p => (p === kind ? null : kind)) }) : undefined}
          style={{
            pointerEvents: visible ? 'auto' : 'none',
            width: 36, height: 36, borderRadius: '50%',
            background: PAPER,
            boxShadow: '0 1px 5px rgba(0,0,0,0.42)',
            border: ring ? `1.5px solid ${INK}` : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            textDecoration: 'none', flexShrink: 0,
          }}
        >
          {ICON[kind]}
        </a>
      ))}
    </div>
  )
}

// ── Lineup picker ──────────────────────────────────────────────────────────
// A small paper drum beside the disc: the act in the middle reads solid, its
// neighbours above and below fade. It loops, so with Clodewerks centred you
// see Couch Brass above and Waffle Taco below. Scroll to browse; tap any act
// to look it up. Every element carries data-artist-rail so the poster's own
// swipe / double-tap handlers leave these touches alone.
const ROW = 34
const VIEW_ROWS = 3
const PICKER_W = 184

function LineupPicker({ event, kind, acts, centerY, onPicked }: {
  event: WallEvent
  kind: Disc
  acts: string[]
  centerY: number
  onPicked: () => void
}) {
  const n = acts.length
  // Enough copies to scroll a good way in either direction before the silent
  // re-centre below; always odd, so there is a middle copy to start in.
  const copies = Math.max(3, Math.ceil(21 / n) | 1)
  const mid = Math.floor(copies / 2) * n
  const listRef = useRef<HTMLDivElement>(null)
  const [center, setCenter] = useState(mid)
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = mid * ROW
  }, [mid])

  const onScroll = () => {
    const el = listRef.current
    if (!el) return
    setCenter(el.scrollTop / ROW)
    // Once the drum stops, quietly move back into the middle copy (same act,
    // same position on screen) so it never runs out of names.
    if (settle.current) clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const i = Math.round(el.scrollTop / ROW)
      if (i < n || i >= (copies - 1) * n) el.scrollTop = (mid + (((i % n) + n) % n)) * ROW
    }, 140)
  }
  useEffect(() => () => { if (settle.current) clearTimeout(settle.current) }, [])

  const H = ROW * VIEW_ROWS
  return (
    <div
      data-artist-rail
      role="listbox"
      aria-label={`Acts on this bill, ${DISC_NAME[kind]}`}
      style={{
        position: 'absolute', right: 46, top: centerY - H / 2, width: PICKER_W, height: H,
        background: PAPER, boxShadow: '0 2px 10px rgba(0,0,0,0.45)', pointerEvents: 'auto',
      }}
    >
      <div
        ref={listRef}
        data-artist-rail
        onScroll={onScroll}
        style={{
          height: '100%', overflowY: 'auto', overscrollBehavior: 'contain',
          scrollSnapType: 'y mandatory', scrollbarWidth: 'none',
          paddingTop: ROW, paddingBottom: ROW, boxSizing: 'border-box',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 30%, #000 70%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 0, #000 30%, #000 70%, transparent 100%)',
        }}
      >
        {Array.from({ length: copies * n }, (_, i) => {
          const act = acts[i % n]
          const d = Math.abs(i - center)
          return (
            <a
              key={i}
              data-artist-rail
              role="option"
              aria-selected={d < 0.5}
              href={HREF[kind](queryFor(event, kind, act))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Look up ${act} on ${DISC_NAME[kind]}`}
              onClick={onPicked}
              style={{
                display: 'flex', alignItems: 'center', height: ROW, padding: '0 12px',
                scrollSnapAlign: 'center', textDecoration: 'none', color: INK,
                fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 17,
                letterSpacing: '0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                opacity: d < 0.5 ? 1 : Math.max(0.22, 1 - d * 0.55),
              }}
            >
              {act}
            </a>
          )
        })}
      </div>
    </div>
  )
}
