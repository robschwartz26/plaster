import { supabase as supabaseAdmin } from '@/lib/supabase'
import { type CropRect } from '@/lib/cropUtils'
import { type CategoryName } from '@/lib/categories'

// ── Constants ────────────────────────────────────────────────

export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string
// import.meta.env.DEV, NOT a hostname check: Capacitor serves the shipped app from
// capacitor://localhost, so hostname==='localhost' is TRUE on device and would leak
// dev-only UI into the App Store build.
export const IS_DEV = import.meta.env.DEV

// Inside Portland proper. These are AREAS of one city, so geocoding must not
// treat them as a city name ("2845 SE Stark St, Northeast" finds nothing).
export const PORTLAND_AREAS = [
  'Northeast', 'Southeast', 'North', 'Northwest', 'Southwest', 'South',
  'Downtown', 'Pearl', 'Alberta', 'Mississippi', 'Hawthorne',
  'Division', 'Burnside',
]

// Cities outside Portland proper — venues live there too (Edgefield, Reser, the
// amphitheater…) and an honest city tag beats shoehorning into a Portland
// sextant. These ARE city names, so geocoding uses them. NOTE: distinct from the
// onboarding home-neighborhood picker (lib/neighborhoods.ts), which stays
// Portland-only by design.
export const METRO_CITIES = [
  'Troutdale', 'Gresham', 'Beaverton', 'Hillsboro', 'Milwaukie',
  'Lake Oswego', 'Oregon City', 'Happy Valley', 'Vancouver WA',
  'Forest Grove', // McMenamins Grand Lodge
  'Tualatin',
  'Bend', // not metro — but Hayden Homes Amphitheater headliners are worth the drive
]

// The curated picker list. Admin forms widen it with whatever cities have been
// written in on existing venues (see NeighborhoodSelect), so a one-off like
// Silverton joins the list for good the moment its venue is saved.
export const NEIGHBORHOODS = [...PORTLAND_AREAS, ...METRO_CITIES]

export function isPortlandArea(s: string | null | undefined): boolean {
  const v = (s ?? '').trim().toLowerCase()
  return !!v && PORTLAND_AREAS.some(a => a.toLowerCase() === v)
}

// ── Shared input styles ──────────────────────────────────────

export const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(240,236,227,0.05)',
  border: '1px solid var(--fg-18)',
  borderRadius: 6,
  padding: '10px 12px',
  color: 'var(--fg)',
  fontFamily: '"Space Grotesk", sans-serif',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
}

export const labelStyle: React.CSSProperties = {
  display: 'block',
  fontFamily: '"Space Grotesk", sans-serif',
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--fg-55)',
  marginBottom: 6,
}

export const fieldStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0,
}

// ── Types ────────────────────────────────────────────────────

export interface Venue {
  id: string
  name: string
  neighborhood: string | null
  address: string | null
  location_lat: number | null
  location_lng: number | null
  website: string | null
  instagram: string | null
  hours: string | null
}

export interface AdminNotification {
  id: string
  type: string
  title: string
  message: string
  event_id: string | null
  recurrence_group_id: string | null
  snoozed_until: string | null
  dismissed: boolean
  created_at: string
}

export type ImportPhase = 'idle' | 'extracting' | 'review' | 'duplicate' | 'uploading' | 'done' | 'error'
export type Category = CategoryName

export interface ExtractedEvent {
  title: string
  venue_name: string
  date: string
  time: string
  address: string
  description: string
  // Which of the two things the title names, and the act itself. The search
  // discs on the poster face need this -- see src/lib/searchQuery.ts.
  artist_name?: string
  title_kind?: 'performer' | 'occasion'
  lineup?: string[]
  category: Category
  confidence: 'high' | 'medium' | 'low'
  uncertain_fields: string[]
  crop?: CropRect
  location_lat?: number
  location_lng?: number
  address_source?: 'db' | 'mapbox' | 'ai' | 'none'
  website?: string
  instagram?: string
  hours?: string
  existing_poster_url?: string
  sold_out?: boolean
}

export type ExtractPayload =
  | { base64: string; mimeType: string }
  | { images: { base64: string; mimeType: string }[] }

// Recurrence vocabulary and calendar math live in the pure module so they can be
// unit-tested without this file's Supabase import; re-exported here so every
// existing caller keeps importing them from adminShared.
export {
  FREQ_LABELS, FREQ_COUNTS, ORDINAL_LABELS, WEEKDAY_LABELS, WEEKDAY_JS,
  getNthWeekdayOfMonth, generateWeekdayOccurrences, generateOccurrenceDates,
  fmtShortDate, planRecurrence,
} from '@/lib/recurrence'
export type { RecurrenceFrequency, OrdinalKey, PlannedDate } from '@/lib/recurrence'

// ── Geocoding ────────────────────────────────────────────────

// cityHint: the venue's neighborhood field. A Portland AREA ('Southeast') is
// ignored — it is not a city. A city ('Silverton', 'Bend', 'Vancouver WA') is
// appended and the Portland proximity bias is dropped, so an out-of-town venue
// lands on the map where it actually is instead of 45 miles away.
// A point typed by a human, in either of the two forms a map gives you when you
// right-click a spot:
//
//   decimal   45.5275, -122.6414
//   DMS       45°31'39.0\"N 122°38'29.1\"W
//
// Some venues have no address to geocode. A farmers market is "Sandy Blvd
// between 24th and 28th"; a street fair is four blocks; a park event is a field.
// The guard below rightly refuses to guess at those, which leaves them off the
// map entirely -- and a market with no pin is no use to someone deciding where
// to go on Saturday.
//
// Coordinates are the way out, and they are better than anything a geocoder
// could return: whoever typed them has already looked at a map, which is
// precisely the step Mapbox cannot do. So they are taken as given, checked only
// for being inside the service area in case of a typo or a swapped sign.
//
// Accepts the degree, prime and quote characters a copy-paste actually carries
// (° ' ' ′ " " ″), because the ones Google Maps hands you are not the ones on a
// keyboard.
function parseCoordinates(raw: string): { lat: number; lng: number } | null {
  const t = raw.trim()

  // DMS: 45°31'39.0"N 122°38'29.1"W  (comma, slash or whitespace between)
  const D = String.raw`(\d{1,3})\s*°\s*(\d{1,2})\s*['\u2018\u2019\u2032]\s*([\d.]+)\s*["\u201C\u201D\u2033]?\s*([NSEW])`
  const dms = t.match(new RegExp(`^${D}[\\s,/]+${D}$`, 'i'))
  if (dms) {
    const toDeg = (d: string, m: string, sec: string, hemi: string) => {
      const v = Number(d) + Number(m) / 60 + Number(sec) / 3600
      return /[SW]/i.test(hemi) ? -v : v
    }
    const a = toDeg(dms[1], dms[2], dms[3], dms[4])
    const b = toDeg(dms[5], dms[6], dms[7], dms[8])
    // Either order: whichever carries N/S is the latitude.
    const lat = /[NS]/i.test(dms[4]) ? a : b
    const lng = /[NS]/i.test(dms[4]) ? b : a
    return inServiceArea(lat, lng) ? { lat, lng } : null
  }

  // Decimal: 45.5275, -122.6414
  const dec = t.match(/^(-?\d{1,3}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)$/)
  if (dec) {
    const lat = Number(dec[1]), lng = Number(dec[2])
    return inServiceArea(lat, lng) ? { lat, lng } : null
  }
  return null
}

function inServiceArea(lat: number, lng: number): boolean {
  return lat >= SERVICE_AREA.minLat && lat <= SERVICE_AREA.maxLat
      && lng >= SERVICE_AREA.minLng && lng <= SERVICE_AREA.maxLng
}

export async function geocodeAddress(address: string, cityHint?: string | null): Promise<{ lat: number; lng: number } | null> {
  // Before anything else: if this is already a point, it needs no geocoding and
  // no second-guessing.
  const typed = parseCoordinates(address)
  if (typed) {
    console.log(`[geocode] coordinates given directly: ${typed.lat}, ${typed.lng}`)
    return typed
  }
  if (!MAPBOX_TOKEN) {
    console.warn('VITE_MAPBOX_TOKEN not set — skipping geocoding')
    return null
  }
  const hint = (cityHint ?? '').trim()
  const cityLike = !!hint && !isPortlandArea(hint)
  let q = address.trim()
  if (cityLike && !new RegExp(`\\b${hint.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(q)) {
    q = `${q}, ${hint}`
  }
  if (!/\b(or|ore|oregon|wa|wash|washington)\b/i.test(q)) {
    // No state and no city of its own → the long-standing Portland default.
    if (!cityLike && !/portland/i.test(q)) q = `${q}, Portland`
    q = `${q}, Oregon`
  }
  const query = encodeURIComponent(q)
  const proximity = cityLike ? '' : '&proximity=-122.6784,45.5051'
  // types=address,poi keeps Mapbox from answering a failed street lookup with
  // the PLACE feature for the city. Without it fifteen venues were written to
  // 45.515197,-122.678367 — the centroid of "Portland, Oregon" — and the map
  // sheet looked frozen, because the camera eased to the same point for every
  // one of them. See migration 136.
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${query}.json?access_token=${MAPBOX_TOKEN}&country=US&limit=1&types=address,poi${proximity}`
  const res = await fetch(url)
  const data = await res.json()
  const feature = data.features?.[0]
  if (!feature) return null
  const [lng, lat] = feature.geometry.coordinates
  if (!acceptGeocode(feature, q, lat, lng)) {
    console.warn(`[geocode] rejected "${feature.place_name}" for "${q}" — no confident match`)
    return null
  }
  return { lat, lng }
}

// Oregon plus south-west Washington: the area Plaster actually covers. A hit
// outside it is a different Portland, not a bad pin — "Portland, OR" with an
// address filter resolves to Portland Avenue in Riverside, California.
const SERVICE_AREA = { minLat: 41.9, maxLat: 46.4, minLng: -124.6, maxLng: -116.4 }

// Mapbox will answer almost anything. A NAME-only query ("Laurelhurst Park,
// Portland, Oregon") comes back as an unrelated street — this token has no POI
// access — and it scores relevance 0.99, so no confidence threshold catches it.
// The one trustworthy signal is `feature.address`: the house number Mapbox
// actually matched. Demand it back, unchanged.
function acceptGeocode(feature: any, query: string, lat: number, lng: number): boolean {
  if (lat < SERVICE_AREA.minLat || lat > SERVICE_AREA.maxLat) return false
  if (lng < SERVICE_AREA.minLng || lng > SERVICE_AREA.maxLng) return false
  if (!(feature.place_type ?? []).some((t: string) => t === 'address' || t.startsWith('poi'))) return false

  const wantNumber = query.trim().match(/^(\d+)\b/)?.[1]
  if (wantNumber) return String(feature.address ?? '') === wantNumber

  // No house number to verify against. An intersection is still checkable —
  // both street names have to come back — and anything else is a guess we
  // decline to make. A venue with no point is dropped from the map, which
  // beats a venue pinned confidently on the wrong street.
  const cross = query.match(/^(.+?)\s*(?:&|\band\b)\s*(.+?),/i)
  if (cross) {
    const place = String(feature.place_name ?? '').toLowerCase()
    const bare = (s: string) => s.toLowerCase().replace(/\b(n|s|e|w|ne|nw|se|sw|st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|way|ct|court|pl|place)\b\.?/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim()
    return bare(cross[1]).length > 0 && bare(cross[2]).length > 0 &&
           bare(cross[1]).split(' ').every(w => place.includes(w)) &&
           bare(cross[2]).split(' ').every(w => place.includes(w))
  }
  return false
}

// ── Recurrence helpers ───────────────────────────────────────

// When the "still running?" check-in should surface for a series whose last
// generated date is `lastDate`. It fires BEFORE the series runs out, not after:
// the old behaviour (+3 months) meant the wall had already been dark for a full
// quarter by the time anyone was told. Two weeks of lead time leaves a couple of
// occurrences still on the wall to extend from. A series imported with little or
// no runway left yields a date in the past, so it surfaces immediately — which
// is correct, it is already urgent.
export const CHECK_IN_LEAD_DAYS = 14

export function checkInDate(lastDate: Date): Date {
  const d = new Date(lastDate)
  d.setDate(d.getDate() - CHECK_IN_LEAD_DAYS)
  return d
}

// ── Venue duplicate detection ────────────────────────────────

export function venueSimilarity(a: string, b: string): number {
  const norm = (s: string) => s.toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9\s]/g, '').trim()
  const na = norm(a), nb = norm(b)
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) return 0.9
  const words = (s: string) => new Set(s.split(/\s+/).filter(w => w.length > 1))
  const wa = words(na), wb = words(nb)
  if (wa.size === 0 || wb.size === 0) return 0
  let overlap = 0
  for (const w of wa) { if (wb.has(w)) overlap++ }
  return overlap / Math.max(wa.size, wb.size)
}

export interface EventSummary {
  id: string
  title: string
  starts_at: string
  venue_id: string | null
  poster_url: string | null
  show_times: string[] | null
}

export function findDuplicateEventGroups(events: EventSummary[]): EventSummary[][] {
  const dayKey = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  }
  const groups: EventSummary[][] = []
  const used = new Set<string>()
  for (let i = 0; i < events.length; i++) {
    if (used.has(events[i].id)) continue
    const group = [events[i]]
    for (let j = i + 1; j < events.length; j++) {
      if (used.has(events[j].id)) continue
      if (
        events[i].venue_id !== null &&
        events[i].venue_id === events[j].venue_id &&
        dayKey(events[i].starts_at) === dayKey(events[j].starts_at) &&
        titleSimilarity(events[i].title, events[j].title) > 0.7
      ) {
        group.push(events[j]); used.add(events[j].id)
      }
    }
    if (group.length > 1) { used.add(events[i].id); groups.push(group) }
  }
  return groups
}

export function findDuplicateVenueGroups(venues: Venue[]): Venue[][] {
  const groups: Venue[][] = []
  const used = new Set<string>()
  for (let i = 0; i < venues.length; i++) {
    if (used.has(venues[i].id)) continue
    const group = [venues[i]]
    for (let j = i + 1; j < venues.length; j++) {
      if (used.has(venues[j].id)) continue
      if (venueSimilarity(venues[i].name, venues[j].name) > 0.7) {
        group.push(venues[j]); used.add(venues[j].id)
      }
    }
    if (group.length > 1) { used.add(venues[i].id); groups.push(group) }
  }
  return groups
}

// ── File utilities ───────────────────────────────────────────

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ── AI extraction ────────────────────────────────────────────

// Carries the edge function's real failure reason (the `{ error }` body) alongside
// the HTTP status, so the UI can surface the true cause instead of a bare "500".
export class ExtractionError extends Error {
  status: number
  detail: string
  constructor(status: number, detail: string) {
    super(detail || `Extraction failed: ${status}`)
    this.name = 'ExtractionError'
    this.status = status
    this.detail = detail
  }
}

// Read the `{ error }` body off a failed extraction response (tolerant of a
// non-JSON body) and throw an ExtractionError with the real reason + status.
async function throwExtractionError(response: Response): Promise<never> {
  let detail = ''
  try {
    const body = await response.json()
    if (typeof body?.error === 'string') detail = body.error
  } catch { /* non-JSON body — fall back to status */ }
  throw new ExtractionError(response.status, detail)
}

// Map an extraction failure to a user-facing message. Two common ops cases get a
// friendlier first line; everything else surfaces the real reason from the body.
export function friendlyExtractionError(e: unknown): string {
  if (e instanceof ExtractionError) {
    const d = e.detail.toLowerCase()
    if (d.includes('credit balance')) return 'The AI account is out of credits — tell Rob.'
    if (e.status === 429 || d.includes('429') || d.includes('rate limit')) return 'AI rate limit hit — wait a minute and retry.'
    return `Extraction failed — ${e.detail || `error ${e.status}`}`
  }
  return e instanceof Error ? e.message : String(e)
}

export async function extractEventFromImage(payload: ExtractPayload): Promise<ExtractedEvent> {
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
  const { data: { session } } = await supabaseAdmin.auth.getSession()
  if (!session?.access_token) {
    throw new Error('You must be signed in to extract poster info. Please sign out and sign back in.')
  }
  const token = session.access_token

  const response = await fetch(`${SUPABASE_URL}/functions/v1/extract-poster`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) await throwExtractionError(response)
  return await response.json() as ExtractedEvent
}

export async function extractScheduleFromImage({ base64, mimeType }: { base64: string; mimeType: string }): Promise<Array<{ date: string; time?: string }>> {
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
  const { data: { session } } = await supabaseAdmin.auth.getSession()
  if (!session?.access_token) {
    throw new Error('You must be signed in. Please sign out and sign back in.')
  }
  const today = new Date().toISOString().slice(0, 10)
  const response = await fetch(`${SUPABASE_URL}/functions/v1/extract-schedule`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
    body: JSON.stringify({ image: { base64, mimeType }, today }),
  })
  if (!response.ok) await throwExtractionError(response)
  const data = await response.json()
  return data.occurrences ?? []
}

// Resolve a drop event to an image File. Accepts a local file OR an image
// dragged straight off a webpage (html/uri/plain URL) — web drags carry no
// File, so the URL is fetched server-side (fetch-image edge fn) to dodge CORS.
export async function fileFromDrop(e: React.DragEvent): Promise<File | null> {
  // READ dataTransfer SYNCHRONOUSLY first — it's only valid during the event
  const local = Array.from(e.dataTransfer.files).find(f => f.type.startsWith('image/'))
  const html  = e.dataTransfer.getData('text/html')
  const uri   = e.dataTransfer.getData('text/uri-list')
  const plain = e.dataTransfer.getData('text/plain')
  if (local) return local
  const fromHtml = html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1]
  const url = uri || fromHtml || plain
  if (!url || !/^https?:\/\//i.test(url)) return null
  const { data: { session } } = await supabaseAdmin.auth.getSession()
  const token = session?.access_token
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ url }),
  })
  if (!res.ok) throw new Error('fetch-image failed')
  const { base64, mimeType } = await res.json()
  const bin = atob(base64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const ext = (mimeType.split('/')[1] || 'jpg').replace('jpeg', 'jpg')
  return new File([bytes], `dropped-${Date.now()}.${ext}`, { type: mimeType })
}

// ── Text utilities ───────────────────────────────────────────

export function titleSimilarity(a: string, b: string): number {
  const words = (s: string) => new Set(s.toLowerCase().split(/\W+/).filter(w => w.length > 2))
  const wa = words(a), wb = words(b)
  if (wa.size === 0 || wb.size === 0) return 0
  return [...wa].filter(w => wb.has(w)).length / Math.max(wa.size, wb.size)
}

export function neighborhoodFromAddress(address: string): string {
  const a = address.toUpperCase()
  if (/\bNE\b/.test(a)) return 'Northeast'
  if (/\bSE\b/.test(a)) return 'Southeast'
  if (/\bNW\b/.test(a)) return 'Northwest'
  if (/\bSW\b/.test(a)) return 'Southwest'
  if (/\bN\b/.test(a) && !/\bNE\b|\bNW\b/.test(a)) return 'North'
  return ''
}


// ── Occurrence merge, shared by the importer and the wall's Edit panel ──────
// Both accumulate dates across repeated schedule drops, so both need the same
// union rule — otherwise the same screenshot would pile up differently in the
// two places.
export type Occ = { date: string; time: string }
// Union of the dates already held and the ones just read off a screenshot.
// Same date+time = the same showing, so it collapses; a date carrying no time
// yields to a timed entry for that day (the time is strictly better info),
// while two different times on one day are kept as separate showings.
export function mergeOccurrences(held: Occ[], incoming: Occ[]): Occ[] {
  const byKey = new Map<string, Occ>()
  for (const o of [...held, ...incoming]) {
    if (!o.date) continue
    byKey.set(`${o.date}T${o.time || ''}`, { date: o.date, time: o.time || '' })
  }
  const all = [...byKey.values()]
  const timedDays = new Set(all.filter(o => o.time).map(o => o.date))
  return all
    .filter(o => o.time || !timedDays.has(o.date))
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
}
