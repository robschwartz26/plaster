import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { TrendChart } from '@/components/admin/charts/TrendChart'
import type { ChartPalette } from '@/components/admin/charts/chartTokens'

interface DayRow { day: string; visits: number; sessions: number }
interface BreakRow { kind: string; label: string; visits: number }

/**
 * Web traffic, for Rob's eyes only.
 *
 * Reads site_visits through two SECURITY INVOKER rollups, so the table's
 * admin-only RLS policy is what actually guards this -- not the fact that the
 * component happens to live behind the admin password.
 *
 * Two numbers rather than one, because they answer different questions and
 * conflating them is how traffic dashboards start lying: VISITS counts
 * arrivals, SESSIONS counts distinct browser sessions. One person opening the
 * site twice in a day is two visits and two sessions; the gap between the
 * columns is the honest shape of repeat interest.
 *
 * Counting began the day this shipped. There is no history before it and no
 * way to invent one, so an empty chart here means "not measured yet", never
 * "nobody came".
 */
export function WebTraffic({ pal, days: windowDays }: { pal: ChartPalette; days: number }) {
  const [rows, setRows] = useState<DayRow[] | null>(null)
  const [breaks, setBreaks] = useState<BreakRow[]>([])
  const [err, setErr] = useState('')

  useEffect(() => {
    let live = true
    ;(async () => {
      const [d, b] = await Promise.all([
        supabase.rpc('site_traffic_daily', { days: windowDays }),
        supabase.rpc('site_traffic_breakdown', { days: windowDays }),
      ])
      if (!live) return
      if (d.error) { setErr(d.error.message); return }
      setRows((d.data ?? []) as DayRow[])
      setBreaks((b.data ?? []) as BreakRow[])
    })()
    return () => { live = false }
  }, [windowDays])

  if (err) return <Note>Could not load traffic — {err}</Note>
  if (!rows) return <Note>Loading…</Note>
  if (!rows.length) {
    return <Note>No visits recorded yet. Counting started when this shipped — an empty chart here means not measured, not nobody.</Note>
  }

  const visits = rows.map(r => Number(r.visits))
  const sessions = rows.map(r => Number(r.sessions))
  const dayLabels = rows.map(r => r.day)
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const group = (k: string) => breaks.filter(b => b.kind === k)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <Stat label="Visits" value={sum(visits)} />
        <Stat label="Sessions" value={sum(sessions)} />
        <Stat label="Busiest day" value={Math.max(...visits)} />
      </div>

      <TrendChart
        pal={pal}
        days={dayLabels}
        series={[
          { label: 'Visits', color: pal.series[0], values: visits },
          { label: 'Sessions', color: pal.series[2], values: sessions },
        ]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16 }}>
        <Breakdown title="Where from" rows={group('referrer')} />
        <Breakdown title="What they open" rows={group('path')} />
        <Breakdown title="On what" rows={group('device')} />
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div style={{ fontFamily: '"Barlow Condensed", sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-40)' }}>{label}</div>
      <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 26, fontWeight: 700, color: 'var(--fg)' }}>{value.toLocaleString()}</div>
    </div>
  )
}

function Breakdown({ title, rows }: { title: string; rows: BreakRow[] }) {
  const top = Math.max(1, ...rows.map(r => Number(r.visits)))
  return (
    <div>
      <div style={{ fontFamily: '"Barlow Condensed", sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-40)', marginBottom: 8 }}>{title}</div>
      {rows.length === 0 && <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-30)' }}>Nothing yet</div>}
      {rows.map(r => (
        <div key={r.label} style={{ marginBottom: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontFamily: '"Space Grotesk", sans-serif', fontSize: 12, color: 'var(--fg-80)' }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
            <span style={{ color: 'var(--fg-55)', flexShrink: 0 }}>{Number(r.visits).toLocaleString()}</span>
          </div>
          {/* Bar length is share of the top row, so the column reads at a glance
              without needing an axis. */}
          <div style={{ height: 3, marginTop: 3, background: 'var(--fg-08)' }}>
            <div style={{ height: '100%', width: `${(Number(r.visits) / top) * 100}%`, background: 'var(--fg-30)' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return <p style={{ margin: 0, fontFamily: '"Space Grotesk", sans-serif', fontSize: 13, color: 'var(--fg-40)', lineHeight: 1.6 }}>{children}</p>
}
