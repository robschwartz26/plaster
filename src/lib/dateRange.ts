// Date helpers for the wall's look-ahead range picker.
//
// Separate from DateRangeSheet.tsx so that file exports only its component:
// mixing constants and helpers in with it breaks Fast Refresh, which the lint
// rule react-refresh/only-export-components catches.

export const MAX_RANGE_DAYS = 30

/** Local midnight. The wall thinks in Portland days, not UTC ones. */
export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function addDays(d: Date, n: number): Date {
  const x = startOfDay(d); x.setDate(x.getDate() + n); return x
}

export function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

/** "DEC 13" / "DEC 13 – DEC 20" -- the wall's date-pill voice: stamped, not written. */
export function formatRange(from: Date, to: Date): string {
  const one = (d: Date) => `${MONTHS[d.getMonth()].slice(0, 3).toUpperCase()} ${d.getDate()}`
  return sameDay(from, to) ? one(from) : `${one(from)} – ${one(to)}`
}
