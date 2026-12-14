/**
 * The wall's look-ahead calendar mark, drawn to Rob's design.
 *
 * A rounded block, a rule across it near the top, and one small square sitting
 * in the lower right -- a calendar reduced to its header band and a single
 * marked day. Deliberately not lucide's CalendarDays: that one draws six dots
 * for days and reads as clutter at 16px, where this stays legible because it
 * is only three shapes.
 *
 * Strokes use currentColor so the button controls its own state (quiet when
 * idle, accent when a range is set) without this file knowing the palette.
 */
export function CalendarIcon({ size = 16, strokeWidth = 2.1 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false"
    >
      {/* the block */}
      <rect x="3" y="3.75" width="18" height="16.5" rx="4.6" />
      {/* the header rule, edge to edge */}
      <path d="M3 10.6h18" />
      {/* the marked day */}
      <rect x="13.6" y="13.3" width="4.4" height="4.1" rx="1.35" />
    </svg>
  )
}
