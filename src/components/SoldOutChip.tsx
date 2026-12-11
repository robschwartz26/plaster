interface Props {
  /** Same block, different word. A cancelled night and a full one are both
      "you are not getting in", and they read as one kind of statement. */
  variant?: 'sold-out' | 'cancelled'
}

export function SoldOutChip({ variant = 'sold-out' }: Props) {
  return (
    <span style={{
      fontFamily: '"Barlow Condensed", sans-serif',
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: '0.11em',
      textTransform: 'uppercase',
      color: '#fff',
      background: 'var(--sold-out)',
      padding: '3px 8px',
      borderRadius: 5,
      flexShrink: 0,
    }}>
      {variant === 'cancelled' ? 'Cancelled' : 'Sold out'}
    </span>
  )
}
