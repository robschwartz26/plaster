import { useEffect, useRef, useState } from 'react'
import type { WallEvent } from '@/types/event'

// Fading paper-disc media rail on the 1-col poster face (focused view only). Music →
// Spotify/YouTube/Google; Comedy → YouTube/Google. Summons on arrival + on tap, fades
// after ~6s. Discs carry data-artist-rail so PosterCard's gesture guard ignores taps
// on them (no stolen swipe / double-tap-like). Universal search links only.

import { discsFor, queryFor, cleanTitle, HREF, type Disc } from '@/lib/searchQuery'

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
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (pinned) return
    setVisible(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(false), 6000)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [summon, pinned])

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
  if (discs.length === 0 || !label) return null

  return (
    <div data-artist-rail {...(tourAnchor ? { 'data-tour': 'discovery' } : {})} style={{
      position: 'absolute', right: 8, bottom: 'calc(env(safe-area-inset-bottom) + 44px)',
      display: 'flex', flexDirection: 'column', gap: 10, zIndex: 8,
      pointerEvents: 'none', opacity: visible ? 1 : 0, transition: 'opacity 1.2s ease',
    }}>
      {discs.map(kind => (
        <a
          key={kind}
          data-artist-rail
          href={HREF[kind](queryFor(event, kind))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Look up ${label} on ${DISC_NAME[kind]}`}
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
