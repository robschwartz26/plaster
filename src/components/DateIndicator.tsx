import type React from 'react'
import { useTheme } from '@/hooks/useTheme'


export interface EventInfo {
  id: string
  title: string
  venue: string
  venue_id: string | null
  startsAt: string // ISO datetime
  likeCount: number
  viewCount: number
  soldOut?: boolean
}

interface Props {
  activeDay: string | null // "YYYY-MM-DD"
  today: string
  eventInfo?: EventInfo | null // when set, show event details instead of date
  onVenueTap?: (venueId: string) => void
  atDatePoster?: { month: number } | null // when set (1-col on a DatePoster), show blank bar
  /** Right-aligned control for this bar. The wall puts its calendar here, so
   *  the date you are looking at and the control that changes it sit together.
   *  Optional because MapScreen renders this bar too and wants nothing there. */
  rightSlot?: React.ReactNode
  /** Tapping the date blocks opens the wall's calendar. Some people reach for
   *  the date itself rather than hunt for an icon, so both work. Only wired on
   *  the wall; the map passes nothing and the blocks stay inert there. */
  onDateTap?: () => void
}

function formatDateBlocks(dateStr: string, today: string) {
  const date = new Date(dateStr + 'T12:00:00')
  const todayDate = new Date(today + 'T12:00:00')
  const diffDays = Math.round((date.getTime() - todayDate.getTime()) / 86400000)

  let label: string
  if (diffDays === 0) label = 'Tonight'
  else if (diffDays === 1) label = 'Tomorrow'
  else label = date.toLocaleDateString('en-US', { weekday: 'long' })

  // On Tonight/Tomorrow the label differs from the weekday, so the abbreviated
  // day block adds info. On any other day the label already IS the weekday, so
  // the "THU" block just repeats "THURSDAY" — drop it then.
  const labelIsWeekday = diffDays !== 0 && diffDays !== 1

  const shortDay = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()
  const dateLabel = date
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    .toUpperCase()

  return { label, shortDay, dateLabel, isFuture: diffDays > 0, labelIsWeekday }
}

function formatTime(iso: string) {
  const d = new Date(iso)
  const h = d.getHours()
  const m = d.getMinutes()
  const ampm = h >= 12 ? 'pm' : 'am'
  const hour = h % 12 || 12
  return m === 0 ? `${hour}${ampm}` : `${hour}:${String(m).padStart(2, '0')}${ampm}`
}

const BLOCK_BASE: React.CSSProperties = {
  fontFamily: '"Barlow Condensed", sans-serif',
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  padding: '3px 10px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  maxWidth: 160,
  display: 'inline-block',
}

export function DateIndicator({ activeDay, today, eventInfo, onVenueTap, atDatePoster, rightSlot, onDateTap }: Props) {
  const { theme } = useTheme()
  // topbar style months (April=4, October=10) have an inverted top bar that reads
  // as continuous with the blank bar — same color in both cases, but kept explicit.
  const isTopbarMonth = atDatePoster ? (atDatePoster.month - 1) % 6 === 3 : false
  const blankBarColor = isTopbarMonth
    ? (theme === 'night' ? '#f0ece3' : '#1a1a1a')
    : (theme === 'night' ? '#f0ece3' : '#1a1a1a')

  // Rendered directly with NO animation layer. This bar previously cross-faded
  // every change through AnimatePresence mode="wait", which must finish an exit
  // animation before showing new content — under fast scrolling the day changes
  // every frame, the exit gets perpetually interrupted, and the bar wedges on a
  // stale day (the long-standing "date indicator freeze"). Rendering plainly
  // means the bar can never disagree with state. Do not reintroduce exit-gated
  // animation here.
  return (
    <div
      className="flex items-center gap-2 px-4"
      style={{ height: 'var(--dateindicator-height)', marginBottom: 8, background: 'var(--bg)' }}
    >
        <div
          className="flex items-center gap-1.5"
          style={eventInfo ? { width: '100%' } : undefined}
        >
          {eventInfo ? (
            // ── Event info mode (1-col, regular poster) ──────────────
            <>
              {/* Left — title · venue · time pills */}
              <div className="flex items-center gap-1.5 overflow-hidden" style={{ flex: 1, minWidth: 0 }}>
                {/* Block 1 — solid: --fg bg, --bg text */}
                <span style={{ ...BLOCK_BASE, background: 'var(--fg)', color: 'var(--bg)' }}>
                  {eventInfo.title}
                </span>
                {/* Block 2 — outline: tappable venue name */}
                <span
                  onClick={() => eventInfo.venue_id && onVenueTap?.(eventInfo.venue_id)}
                  style={{
                    ...BLOCK_BASE,
                    border: '1px solid var(--fg-40)',
                    color: 'var(--fg-80)',
                    cursor: eventInfo.venue_id ? 'pointer' : 'default',
                  }}
                >
                  {eventInfo.venue}
                </span>
                {/* Block 3 — ghost */}
                <span style={{ ...BLOCK_BASE, color: 'var(--fg-65)' }}>
                  {formatTime(eventInfo.startsAt)}
                </span>

              </div>

              {/* Right — ♥ count  👁 count */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexShrink: 0,
                  fontFamily: '"Barlow Condensed", sans-serif',
                  fontWeight: 700,
                  fontSize: 13,
                  letterSpacing: '0.06em',
                }}
              >
                {/* \uFE0E forces text presentation — prevents iOS from rendering ♥ as red emoji */}
                <span style={{ color: 'var(--fg-55)' }}>{'♥\uFE0E'} {eventInfo.likeCount}</span>
                <span style={{ color: 'var(--fg-55)', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M1 8C1 8 3.5 3 8 3s7 5 7 5-2.5 5-7 5S1 8 1 8z" />
                    <circle cx="8" cy="8" r="2" />
                  </svg>
                  {eventInfo.viewCount}
                </span>
              </div>
            </>
          ) : atDatePoster ? (
            // ── Blank bar mode (1-col, DatePoster at top) ────────────
            <div style={{ height: 20, width: '100%', borderRadius: 2, background: blankBarColor }} />
          ) : activeDay ? (
            // ── Date mode (2-5 col) ──────────────────────────────────
            (() => {
              const d = formatDateBlocks(activeDay, today)
              const Wrap = onDateTap ? 'button' : 'div'
              return (
                <Wrap
                  onClick={onDateTap}
                  // Names the date it is showing, not just the action: the
                  // calendar icon in this same bar is already "Pick dates",
                  // and two controls answering to one name is a bad thing to
                  // hand a screen reader.
                  aria-label={onDateTap ? `${d.label} ${d.dateLabel} — pick dates` : undefined}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'none', border: 'none', padding: 0,
                    font: 'inherit', textAlign: 'left',
                    cursor: onDateTap ? 'pointer' : 'default',
                  }}
                >
                  {/* Future days stay quieter than today, but must remain
                      readable — grey-on-grey failed that. */}
                  <span
                    style={{
                      ...BLOCK_BASE,
                      background: d.isFuture ? 'var(--fg-18)' : 'var(--fg)',
                      color:      d.isFuture ? 'var(--fg-80)' : 'var(--bg)',
                    }}
                  >
                    {d.label}
                  </span>

                  {/* Skip the abbreviated day block when the label is already the
                      weekday (future days) — otherwise "THURSDAY · THU" repeats. */}
                  {!d.labelIsWeekday && (
                    <span
                      style={{
                        ...BLOCK_BASE,
                        border: `1px solid ${d.isFuture ? 'var(--fg-25)' : 'var(--fg-40)'}`,
                        color:  d.isFuture ? 'var(--fg-55)' : 'var(--fg-80)',
                      }}
                    >
                      {d.shortDay}
                    </span>
                  )}

                  <span
                    style={{
                      ...BLOCK_BASE,
                      color: d.isFuture ? 'var(--fg-40)' : 'var(--fg-65)',
                    }}
                  >
                    {d.dateLabel}
                  </span>
                </Wrap>
              )
            })()
          ) : null}
        </div>
        {rightSlot && (
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            {rightSlot}
          </div>
        )}
    </div>
  )
}
