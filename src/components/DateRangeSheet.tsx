import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ArrowRight, X } from 'lucide-react'
import { MAX_RANGE_DAYS, startOfDay, addDays, sameDay, MONTHS, formatRange } from '@/lib/dateRange'

const DOW = ['S','M','T','W','T','F','S']

// Same orange a Trivia event wears (categories.ts Trivia color2): a chosen
// date reads as Plaster's own colour, not a second accent for one control.
const PICK_ORANGE = '#fb923c'

interface Props {
  initial: { from: Date; to: Date } | null
  onApply: (range: { from: Date; to: Date }) => void
  onClose: () => void
}

/**
 * Pick a day, or a stretch of days, to look ahead at.
 *
 * Only forward. The wall is a thing you plan a night out from, and there is
 * nothing to plan in a Tuesday that has already happened -- so past days are
 * present but unreachable, and the month arrow will not walk back past the
 * current month. Showing them greyed rather than hiding them keeps the grid
 * the shape of a calendar instead of a ragged first row.
 *
 * The 30-day ceiling is enforced by DIMMING days past the limit once a start
 * is chosen, rather than by rejecting the tap afterwards. The constraint is
 * visible before you act on it, which is the difference between a wall and a
 * trapdoor.
 */
export function DateRangeSheet({ initial, onApply, onClose }: Props) {
  const today = startOfDay(new Date())
  const [month, setMonth] = useState(() => {
    const base = initial?.from ?? today
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })
  // `to === null` means "start chosen, waiting for the other end".
  const [from, setFrom] = useState<Date | null>(initial?.from ?? null)
  const [to, setTo] = useState<Date | null>(initial?.to ?? null)

  const atFirstMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const limit = from && !to ? addDays(from, MAX_RANGE_DAYS - 1) : null

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const out: (Date | null)[] = Array(first.getDay()).fill(null)
    for (let i = 1; i <= days; i++) out.push(new Date(month.getFullYear(), month.getMonth(), i))
    return out
  }, [month])

  const tap = (d: Date) => {
    if (d < today) return
    if (limit && d > limit) return
    if (!from || (from && to)) { setFrom(d); setTo(null); return }  // start a new selection
    if (d < from) { setFrom(d); setTo(null); return }               // tapped earlier: restart there
    setTo(d)
  }

  // A single tap is a single day: from with no to applies as that one day.
  const resolved = from ? { from, to: to ?? from } : null

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 'calc(env(safe-area-inset-top) + 64px)' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ width: 'min(360px, calc(100vw - 32px))', background: 'var(--bg)', border: '1px solid var(--fg-15)', padding: 16, maxHeight: 'calc(100vh - 140px)', overflowY: 'auto' }}
      >
        {/* month nav */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <button
            onClick={() => !atFirstMonth && setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            disabled={atFirstMonth}
            aria-label="Previous month"
            style={{ background: 'none', border: 'none', padding: 6, cursor: atFirstMonth ? 'default' : 'pointer', color: atFirstMonth ? 'var(--fg-15)' : 'var(--fg-55)' }}
          >
            <ChevronLeft size={18} />
          </button>
          <div style={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 18, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--fg)' }}>
            {MONTHS[month.getMonth()]} {month.getFullYear()}
          </div>
          <button
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            aria-label="Next month"
            style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', color: 'var(--fg-55)' }}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 6 }}>
          {DOW.map((d, i) => (
            <div key={i} style={{ textAlign: 'center', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.1em', color: 'var(--fg-30)' }}>{d}</div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          {cells.map((d, i) => {
            if (!d) return <div key={i} />
            const past = d < today
            const beyond = !!limit && d > limit
            const isFrom = !!from && sameDay(d, from)
            const isTo = !!to && sameDay(d, to)
            const between = !!from && !!to && d > from && d < to
            const on = isFrom || isTo
            return (
              <button
                key={i}
                onClick={() => tap(d)}
                disabled={past || beyond}
                aria-label={`${MONTHS[d.getMonth()]} ${d.getDate()}`}
                style={{
                  aspectRatio: '1', border: 'none', borderRadius: 0,   // sharp corners: date blocks are stamps
                  background: on ? PICK_ORANGE : between ? 'rgba(251,146,60,0.22)' : 'transparent',
                  color: on ? '#fff' : (past || beyond) ? 'var(--fg-15)' : 'var(--fg)',
                  fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: 15,
                  cursor: (past || beyond) ? 'default' : 'pointer',
                  outline: sameDay(d, today) && !on ? '1px solid var(--fg-30)' : 'none', outlineOffset: -1,
                }}
              >
                {d.getDate()}
              </button>
            )
          })}
        </div>

        {/* footer: what you picked, and the way out */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 16 }}>
          <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: resolved ? 'var(--fg)' : 'var(--fg-30)' }}>
            {resolved
              ? `${formatRange(resolved.from, resolved.to)}${from && !to ? ' — pick an end, or confirm for one day' : ''}`
              : 'Pick a day, or a stretch of days'}
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {/* Always present, next to the arrow: leaving should be as plain as
                confirming. Tapping the backdrop closes it too, but that is a
                thing you have to know -- an X is a thing you can see. It only
                dismisses; clearing an active range is the bar's Clear, so the
                two jobs never share one control. */}
            <button
              onClick={onClose}
              aria-label="Close calendar"
              style={{ width: 38, height: 38, border: '1px solid var(--fg-25)', background: 'transparent', color: 'var(--fg-55)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
            <button
              onClick={() => resolved && (onApply(resolved), onClose())}
              disabled={!resolved}
              aria-label="Show these dates"
              style={{
                width: 38, height: 38, border: 'none',
                background: resolved ? PICK_ORANGE : 'var(--fg-08)',
                color: resolved ? '#fff' : 'var(--fg-25)',
                display: 'grid', placeItems: 'center', cursor: resolved ? 'pointer' : 'default',
              }}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
