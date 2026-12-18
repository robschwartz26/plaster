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
  // Which act is in the middle of the wheel, as an offset from the first.
  const [sel, setSel] = useState(0)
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

  // Swiping on to another poster closes it (tourAnchor is true only on the
  // card that is on screen).
  const [wasOnScreen, setWasOnScreen] = useState(tourAnchor)
  if (tourAnchor !== wasOnScreen) {
    setWasOnScreen(tourAnchor)
    if (!tourAnchor) setPicker(null)
  }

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
  const act = acts[((sel % acts.length) + acts.length) % acts.length]
  const close = () => setPicker(null)

  return (
    <>
      {/* Dim the poster -- only the poster: this sits inside the card, so the
          chips, date bar and tab bar stay lit. Darkened, never blurred, so the
          poster keeps its character underneath. Always mounted so it can fade. */}
      <div
        data-artist-rail
        aria-hidden
        onClick={close}
        style={{
          position: 'absolute', inset: 0, zIndex: 7,
          background: 'rgba(12,11,11,0.66)',
          opacity: picker ? 1 : 0, transition: 'opacity 200ms ease',
          pointerEvents: picker ? 'auto' : 'none',
        }}
      />
      <div ref={railRef} data-artist-rail {...(tourAnchor ? { 'data-tour': 'discovery' } : {})} style={{
        position: 'absolute', right: 8, bottom: 'calc(env(safe-area-inset-bottom) + 44px)',
        display: 'flex', flexDirection: 'column', gap: 10, zIndex: 8,
        pointerEvents: 'none', opacity: visible ? 1 : 0, transition: 'opacity 1.2s ease',
      }}>
        {picker && (
          <LineupWheel
            kind={picker}
            category={event.category}
            acts={acts}
            // Centred on the disc that opened it: discs are 36px with a 10px gap.
            centerY={discs.indexOf(picker) * 46 + 18}
            onSelect={setSel}
            href={a => HREF[picker](queryFor(event, picker, a))}
            onOpen={close}
          />
        )}
        {discs.map(kind => {
          const open = picker === kind
          return (
            <a
              key={kind}
              data-artist-rail
              // Open, this disc searches the act in the middle of the wheel.
              href={HREF[kind](queryFor(event, kind, open ? act : picks(kind) ? acts[0] : undefined))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={open ? `Look up ${act} on ${DISC_NAME[kind]}` : picks(kind) ? `Choose an act to look up on ${DISC_NAME[kind]}` : `Look up ${label} on ${DISC_NAME[kind]}`}
              aria-expanded={picks(kind) ? open : undefined}
              onClick={picks(kind) ? (e => {
                if (open) { close(); return }   // let the link open the chosen act
                e.preventDefault(); setSel(0); setPicker(kind)
              }) : undefined}
              style={{
                pointerEvents: visible ? 'auto' : 'none',
                width: 36, height: 36, borderRadius: '50%',
                background: PAPER,
                // The open disc gets an ink ring inside a paper halo; the others
                // sink back with the poster.
                boxShadow: open ? `0 0 0 2.5px ${INK}, 0 0 0 4.5px ${PAPER}, 0 1px 8px rgba(0,0,0,0.5)` : '0 1px 5px rgba(0,0,0,0.42)',
                border: ring ? `1.5px solid ${INK}` : 'none',
                opacity: picker && !open ? 0.3 : 1,
                transition: 'opacity 200ms ease, box-shadow 200ms ease',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                textDecoration: 'none', flexShrink: 0,
              }}
            >
              {ICON[kind]}
            </a>
          )
        })}
      </div>
    </>
  )
}

// ── Lineup wheel ───────────────────────────────────────────────────────────
// The acts as type, right-aligned beside the disc: the one in the middle large
// and cream, its neighbours smaller and grey, looping forever. Scroll to move
// it (a tick on each new act); tap the middle act -- or the disc -- to open it;
// tap a neighbour to bring it to the middle. Everything carries
// data-artist-rail so the poster's own swipe / double-tap handlers ignore it.
const ROW = 34
const VIEW_ROWS = 3
const WHEEL_W = 240

function tick() {
  // Web Vibration: Android only. A true iOS tick needs @capacitor/haptics,
  // a native plugin, i.e. an App Store build rather than an OTA.
  try { navigator.vibrate?.(6) } catch { /* ignore */ }
}

function LineupWheel({ kind, category, acts, centerY, onSelect, href, onOpen }: {
  kind: Disc
  category: string
  acts: string[]
  centerY: number
  onSelect: (i: number) => void
  href: (act: string) => string
  onOpen: () => void
}) {
  const n = acts.length
  // Enough copies to scroll a long way either direction before the silent
  // re-centre; always odd, so there is a middle copy to start in.
  const copies = Math.max(3, Math.ceil(21 / n) | 1)
  const mid = Math.floor(copies / 2) * n
  const listRef = useRef<HTMLDivElement>(null)
  const [center, setCenter] = useState(mid)
  const lastSel = useRef(mid)
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = mid * ROW
  }, [mid])
  useEffect(() => () => { if (settle.current) clearTimeout(settle.current) }, [])

  const onScroll = () => {
    const el = listRef.current
    if (!el) return
    const c = el.scrollTop / ROW
    setCenter(c)
    const i = Math.round(c)
    if (i !== lastSel.current) { lastSel.current = i; onSelect(i - mid); tick() }
    // Once it stops, quietly hop back into the middle copy -- same act, same
    // place on screen -- so it never runs out of names.
    if (settle.current) clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const j = Math.round(el.scrollTop / ROW)
      if (j < n || j >= (copies - 1) * n) {
        const k = mid + (((j % n) + n) % n)
        lastSel.current = k
        el.scrollTop = k * ROW
      }
    }, 140)
  }

  const H = ROW * VIEW_ROWS
  const musical = category === 'Live Music' || category === 'Jazz'
  const caption = `${kind === 'spotify' ? 'Listen' : 'Watch'} · Pick ${musical ? 'a band' : 'an act'}`
  return (
    <div data-artist-rail style={{
      position: 'absolute', right: 52, top: centerY - H / 2, width: WHEEL_W, height: H,
      pointerEvents: 'none',
    }}>
      <div style={{
        position: 'absolute', right: 0, bottom: '100%', marginBottom: 4,
        fontFamily: '"Space Grotesk", sans-serif', fontSize: 10, fontWeight: 500,
        letterSpacing: '0.2em', textTransform: 'uppercase', color: PAPER, opacity: 0.85,
        whiteSpace: 'nowrap',
      }}>{caption}</div>
      <div
        ref={listRef}
        data-artist-rail
        role="listbox"
        aria-label={`Acts on this bill, ${DISC_NAME[kind]}`}
        onScroll={onScroll}
        style={{
          height: '100%', overflowY: 'auto', overscrollBehavior: 'contain',
          scrollSnapType: 'y mandatory', scrollbarWidth: 'none', pointerEvents: 'auto',
          paddingTop: ROW, paddingBottom: ROW, boxSizing: 'border-box',
        }}
      >
        {Array.from({ length: copies * n }, (_, i) => {
          const a = acts[i % n]
          const d = Math.min(1, Math.abs(i - center))
          const selected = Math.abs(i - center) < 0.5
          return (
            <a
              key={i}
              data-artist-rail
              role="option"
              aria-selected={selected}
              href={href(a)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={selected ? `Look up ${a} on ${DISC_NAME[kind]}` : a}
              onClick={e => {
                if (selected) { onOpen(); return }
                // A neighbour: bring it to the middle rather than open it.
                e.preventDefault()
                listRef.current?.scrollTo({ top: i * ROW, behavior: 'smooth' })
              }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                height: ROW, scrollSnapAlign: 'center', textDecoration: 'none',
                fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700,
                fontSize: 26 - 6 * d, lineHeight: 1, letterSpacing: '0.01em',
                textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                color: PAPER, opacity: 1 - 0.5 * d,
                textShadow: '0 1px 6px rgba(0,0,0,0.45)',
              }}
            >
              {a}
            </a>
          )
        })}
      </div>
    </div>
  )
}
