// Unified wall event type — used by all UI components.
// Both mock data and Supabase DB events are normalized to this shape.
export interface WallEvent {
  id: string
  title: string
  venue_id: string | null
  venue_name: string
  starts_at: string
  category: string
  poster_url: string | null
  // Gradient fallback shown when no poster_url
  color1: string
  color2: string
  view_count: number
  like_count: number
  fill_frame?: boolean
  focal_x?: number
  focal_y?: number
  poster_offset_x?: number
  poster_offset_y?: number
  sold_out?: boolean
  cancelled?: boolean
  sold_out_report_count?: number
  show_times?: string[] | null
  artist_name?: string | null
  // Set by the ingester (migration 154). Null = fall back to heuristics.
  title_kind?: 'performer' | 'occasion' | null
  // Every act on the bill, billing order (migration 159). Null = not read yet.
  lineup?: string[] | null
  trending_score: number
  recurrence_group_id?: string | null
  // Set in the Review queue; seeded from the title on insert (migration 112).
  is_holiday?: boolean | null
  time_tbd?: boolean | null
}
