import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { Image as ScriptImage } from "https://deno.land/x/imagescript@1.2.17/mod.ts"

// ── scrape-sources ─────────────────────────────────────────────────────────────
// Auto-ingest: scrape structured event data into the pending review pipeline.
// Modes:
//   Registered sources: { sourceId?: string, all?: boolean, dryRun?: boolean }
//   Ad-hoc URL import:  { adhocUrl: string, venueId?: string, dryRun?: boolean,
//                         events?: AdhocEvent[] }  ← import step posts back the
//                         dryRun-parsed selection (avoids re-running AI extraction)
//   Venue enrichment:   { enrichVenueFromUrl: string } → venue draft, NO inserts
// Ad-hoc extraction pipeline (most Portland calendars are client-rendered, so
// plain HTML often shows zero events):
//   JSON-LD → hidden-endpoint probes (WP Tribe REST + Squarespace ?format=json)
//   → one-hop link hunt to a calendar-ish page (re-running JSON-LD + probes there)
//   → AI text fallback → empty.
// Gate: is_admin ONLY. Deployed with --no-verify-jwt; the JWT + role check below
// is the real gate (same pattern as extract-poster).

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const BOT_UA = 'PlasterBot/0.1 (+https://plasterthewall.com)'
const BROWSER_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'
const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const MAX_DAYS_OUT = 120 // default ingest horizon (days); see clampDays

// Configurable horizon: integer clamp 1..180, default 120 (missing/invalid input).
function clampDays(n: unknown): number {
  const v = typeof n === 'number' ? Math.round(n) : parseInt(String(n ?? ''), 10)
  if (!Number.isFinite(v)) return MAX_DAYS_OUT
  return Math.min(180, Math.max(1, v))
}
const PAGE_TIMEOUT_MS = 10000
const PAGE_FETCH_BUDGET = 5
const IMAGE_TOTAL_BUDGET_MS = 25000
const MAX_ADHOC_EVENTS = 40
const AI_TEXT_CAP = 20000
const EXTRACT_MODEL = Deno.env.get('EXTRACT_MODEL') ?? 'claude-sonnet-4-6'
// ai_confidence is NUMERIC in this schema (ImportForm maps high→95):
const CONFIDENCE_STRUCTURED = 95
const CONFIDENCE_AI = 70

interface ScrapedEvent {
  title: string
  starts_at: string // ISO
  portland_date: string // YYYY-MM-DD in America/Los_Angeles
  event_url: string
  image: string | null
  description: string | null
  soldOut?: boolean
  timeTbd?: boolean        // source printed no clock; starts_at's time is a placeholder
  _venue_name?: string
}

// schema.org offers.availability → sold out ("SoldOut" or the URL form;
// offers may be a single object or an array).
function offersSoldOut(offers: unknown): boolean {
  const list = Array.isArray(offers) ? offers : offers ? [offers] : []
  for (const o of list) {
    const av = (o as Record<string, unknown>)?.availability
    if (typeof av === 'string' && /soldout/i.test(av)) return true
  }
  return false
}

// Title-level sold-out detection + conservative cleanup: strip a parenthesized
// "(sold out)" / "[sold out]" or a trailing "- sold out" so dedupe stays
// consistent (normalizeName comparisons keep working — both sides cleaned).
function detectSoldOut(rawTitle: string): { title: string; soldOut: boolean } {
  if (!/\bsold[\s-]?out\b/i.test(rawTitle)) return { title: rawTitle, soldOut: false }
  const cleaned = rawTitle
    .replace(/\s*[([]\s*sold[\s-]?out\s*[)\]]/gi, '')
    .replace(/\s*[-–—:|·]+\s*sold[\s-]?out\s*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return { title: cleaned || rawTitle, soldOut: true }
}

interface AdhocEvent extends ScrapedEvent {
  venue_id: string | null
  venue_name: string | null
  needsVenue: boolean
  confidence: number
  suggested_venue_id?: string
  suggested_venue_name?: string
  venue_latest?: string | null // coverage high-water mark (informational)
}

// Normalize a venue/title for matching + dedupe: lowercase, straighten curly
// quotes, strip punctuation, collapse whitespace, drop a leading "the ".
function normalizeName(s: string): string {
  return s.toLowerCase()
    .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"')
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Same scoring as adminShared.venueSimilarity (ported): exact → 1, containment
// → 0.9, else word overlap / max word count.
function nameSimilarity(a: string, b: string): number {
  const na = normalizeName(a), nb = normalizeName(b)
  if (!na || !nb) return 0
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) return 0.9
  const words = (s: string) => new Set(s.split(/\s+/).filter(w => w.length > 1))
  const wa = words(na), wb = words(nb)
  if (wa.size === 0 || wb.size === 0) return 0
  let overlap = 0
  for (const w of wa) { if (wb.has(w)) overlap++ }
  return overlap / Math.max(wa.size, wb.size)
}

const VENUE_AUTOMATCH_THRESHOLD = 0.85

interface SourceResult {
  sourceId: string
  venue: string
  url: string
  found: number
  wouldInsert?: number
  samples?: Array<{ title: string; date: string }>
  inserted?: number
  skipped?: number
  error?: string
  rewriteFailures?: number
  rewriteError?: string
  enriched?: number
  enrichTried?: number
  beyondHorizon?: number
  past?: number
}

// Budgeted page fetcher: PlasterBot UA first; ONE browser-UA retry on
// 403/404/network-fail. A logical fetch (incl. its retry) costs 1 budget unit.
class PageFetcher {
  remaining: number
  notes: string[] = []
  constructor(budget = PAGE_FETCH_BUDGET) { this.remaining = budget }
  async get(url: string): Promise<{ status: number; text: string; contentType: string } | null> {
    if (this.remaining <= 0) { this.notes.push(`budget exhausted, skipped ${url}`); return null }
    this.remaining--
    const attempt = async (ua: string) => {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': ua, 'Accept': '*/*' },
          signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
          redirect: 'follow',
        })
        return { status: res.status, text: await res.text().catch(() => ''), contentType: res.headers.get('content-type') ?? '' }
      } catch { return { status: 0, text: '', contentType: '' } }
    }
    const first = await attempt(BOT_UA)
    if (first.status !== 0 && first.status !== 403 && first.status !== 404) return first
    const second = await attempt(BROWSER_UA)
    if (second.status > 0 && second.status < 400) this.notes.push(`${url} needed browser UA`)
    return second
  }
}

// fetch() requires a scheme — normalize user-entered URLs ("kellysolympian.com")
// at every entry point so scheme-less input can't fail with "page fetch 0".
function ensureScheme(u: string): string {
  const t = u.trim()
  return /^https?:\/\//i.test(t) ? t : `https://${t}`
}

// Exact PT offset for a given date via Intl (handles DST boundaries precisely);
// the old month heuristic was an hour off for ~3 weeks/year near the switches,
// which could flip a late show's stored date and dedupe key.
function portlandOffset(dateStr: string): string {
  const noonUtc = new Date(`${dateStr}T12:00:00Z`)
  const tzName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', timeZoneName: 'shortOffset' })
    .formatToParts(noonUtc).find(p => p.type === 'timeZoneName')?.value ?? 'GMT-8'
  const m = tzName.match(/GMT([+-]?\d{1,2})/)
  const hrs = m ? parseInt(m[1], 10) : -8
  return `${hrs < 0 ? '-' : '+'}${String(Math.abs(hrs)).padStart(2, '0')}:00`
}

// Combine extracted date (+ optional time) AS America/Los_Angeles — never a naive
// new Date() in the UTC runtime. Default show time 20:00.
function ptTimestamp(date: string, time: string | null): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const t = time && /^\d{2}:\d{2}$/.test(time) ? time : '20:00'
  const d = new Date(`${date}T${t}:00${portlandOffset(date)}`)
  return isNaN(d.getTime()) ? null : d
}

// JSON-LD startDate → Date. Date-only / zone-less ISO = assume Portland.
function parseStartDate(raw: unknown): Date | null {
  if (typeof raw !== 'string' || !raw.trim()) return null
  const s = raw.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return ptTimestamp(s, null)
  let d: Date
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
    d = new Date(`${s}${portlandOffset(s)}`)
  } else {
    d = new Date(s)
  }
  return isNaN(d.getTime()) ? null : d
}

// ptTimestamp falls back to 20:00 when a source prints no time. Persisted as
// events.time_tbd so an invented hour never passes for a real one.
function timeUnknown(time: string | null): boolean {
  return !(time && /^\d{2}:\d{2}$/.test(time))
}
function portlandDate(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(d)
}

function portlandToday(): string {
  return portlandDate(new Date())
}

// Visibility: events parsed but dropped by the horizon window. A page that
// features only far-future shows would otherwise look like a failed scrape
// ("found 0") — these counts surface "6 beyond horizon · 2 already past".
interface WindowStats { beyondHorizon: number; past: number }

// True when d is within [now, maxOut]; tallies WHY an out-of-window event dropped.
function windowCheck(d: Date, now: number, maxOut: number, stats?: WindowStats): boolean {
  if (d.getTime() < now) { if (stats) stats.past++; return false }
  if (d.getTime() > maxOut) { if (stats) stats.beyondHorizon++; return false }
  return true
}

// "90" → "3-month", "45" → "45-day" (months only for clean multiples of ~30).
function horizonLabel(days: number): string {
  const months = Math.round(days / 30)
  return months >= 1 && Math.abs(days - months * 30) <= 2 ? `${months}-month` : `${days}-day`
}

// Pull every <script type="application/ld+json"> block and parse tolerantly.
function extractJsonLdBlocks(html: string): unknown[] {
  const blocks: unknown[] = []
  const re = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    try { blocks.push(JSON.parse(m[1].trim())) } catch { /* skip unparseable block */ }
  }
  return blocks
}

function isEventType(t: unknown): boolean {
  if (typeof t === 'string') return t === 'Event' || t.endsWith('Event')
  if (Array.isArray(t)) return t.some(isEventType)
  return false
}

function collectEvents(node: unknown, out: Record<string, unknown>[]) {
  if (Array.isArray(node)) { node.forEach(n => collectEvents(n, out)); return }
  if (!node || typeof node !== 'object') return
  const obj = node as Record<string, unknown>
  if (isEventType(obj['@type'])) out.push(obj)
  if (Array.isArray(obj['@graph'])) collectEvents(obj['@graph'], out)
}

function pickImage(img: unknown): string | null {
  if (typeof img === 'string') return img
  if (Array.isArray(img) && img.length) return pickImage(img[0])
  if (img && typeof img === 'object' && typeof (img as Record<string, unknown>).url === 'string') {
    return (img as Record<string, string>).url
  }
  return null
}

function resolveUrl(maybe: unknown, base: string): string {
  if (typeof maybe !== 'string' || !maybe.trim()) return base
  try { return new URL(maybe, base).href } catch { return base }
}

// Decode HTML entities — venue feeds are full of them ("Kelly&#8217;s Olympian",
// "CARL &#038; WES"). Without this, fuzzy venue matching and dedupe keys see
// "kelly8217s olympian" and fail. Numeric decimal/hex via fromCodePoint (invalid
// → left as-is); a pragmatic named set; unknown named entities pass through.
const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', nbsp: ' ', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
  hellip: '…', ndash: '–', mdash: '—', eacute: 'é', egrave: 'è', agrave: 'à',
  ouml: 'ö', uuml: 'ü', ntilde: 'ñ', ccedil: 'ç',
}

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (m, hex) => { try { return String.fromCodePoint(parseInt(hex, 16)) } catch { return m } })
    .replace(/&#(\d+);/g, (m, dec) => { try { return String.fromCodePoint(parseInt(dec, 10)) } catch { return m } })
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m)
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

// JSON-LD on a page → ScrapedEvents within the ingest window.
function mapJsonLdEvents(html: string, baseUrl: string, now: number, maxOut: number, stats?: WindowStats): ScrapedEvent[] {
  const rawEvents: Record<string, unknown>[] = []
  for (const block of extractJsonLdBlocks(html)) collectEvents(block, rawEvents)
  const mapped: ScrapedEvent[] = []
  for (const ev of rawEvents) {
    const rawTitle = typeof ev.name === 'string' ? decodeEntities(ev.name).trim() : ''
    const { title, soldOut: titleSold } = detectSoldOut(rawTitle)
    const start = parseStartDate(ev.startDate)
    if (!title || !start) continue
    if (!windowCheck(start, now, maxOut, stats)) continue
    const desc = typeof ev.description === 'string' ? stripTags(ev.description).slice(0, 400) : null
    const loc = ev.location as Record<string, unknown> | undefined
    const venueName = loc && typeof loc.name === 'string' ? decodeEntities(loc.name).trim() : undefined
    mapped.push({
      title,
      starts_at: start.toISOString(),
      portland_date: portlandDate(start),
      event_url: resolveUrl(ev.url, baseUrl),
      image: pickImage(ev.image),
      description: desc || null,
      soldOut: titleSold || offersSoldOut(ev.offers),
      ...(venueName ? { _venue_name: venueName } : {}),
    })
  }
  return mapped
}

// Hidden endpoint probe 1: WP The Events Calendar REST API.
async function probeTribe(fetcher: PageFetcher, origin: string, now: number, maxOut: number, stats?: WindowStats): Promise<ScrapedEvent[]> {
  const res = await fetcher.get(`${origin}/wp-json/tribe/events/v1/events?per_page=50`)
  if (!res || res.status !== 200) return []
  let json: { events?: Array<Record<string, unknown>> } | null = null
  try { json = JSON.parse(res.text) } catch { return [] }
  const out: ScrapedEvent[] = []
  for (const ev of json?.events ?? []) {
    const { title, soldOut } = detectSoldOut(typeof ev.title === 'string' ? stripTags(ev.title) : '')
    // Tribe start_date is venue-local ("YYYY-MM-DD HH:MM:SS") — Portland venues → PT.
    const sd = typeof ev.start_date === 'string' ? ev.start_date : ''
    const [date, timeFull] = sd.split(' ')
    const start = date ? ptTimestamp(date, timeFull ? timeFull.slice(0, 5) : null) : null
    if (!title || !start) continue
    if (!windowCheck(start, now, maxOut, stats)) continue
    const img = ev.image as Record<string, unknown> | undefined
    const venue = ev.venue as Record<string, unknown> | undefined
    out.push({
      title,
      starts_at: start.toISOString(),
      portland_date: portlandDate(start),
      event_url: typeof ev.url === 'string' ? ev.url : origin,
      image: img && typeof img.url === 'string' ? img.url : null,
      description: typeof ev.description === 'string' ? stripTags(ev.description).slice(0, 400) || null : null,
      soldOut,
      ...(venue && typeof venue.venue === 'string' ? { _venue_name: decodeEntities(venue.venue).trim() } : {}),
    })
  }
  return out
}

// Hidden endpoint probe 2: Squarespace collection JSON (?format=json).
async function probeSquarespace(fetcher: PageFetcher, pageUrl: string, now: number, maxOut: number, stats?: WindowStats): Promise<ScrapedEvent[]> {
  const probeUrl = `${pageUrl}${pageUrl.includes('?') ? '&' : '?'}format=json`
  const res = await fetcher.get(probeUrl)
  if (!res || res.status !== 200) return []
  let json: Record<string, unknown> | null = null
  try { json = JSON.parse(res.text) } catch { return [] }
  const items = (json?.upcoming ?? json?.items ?? (json?.collection as Record<string, unknown> | undefined)?.items) as Array<Record<string, unknown>> | undefined
  if (!Array.isArray(items)) return []
  const origin = new URL(pageUrl).origin
  const out: ScrapedEvent[] = []
  for (const it of items) {
    const { title, soldOut } = detectSoldOut(typeof it.title === 'string' ? decodeEntities(it.title).trim() : '')
    // Squarespace startDate is epoch milliseconds.
    const start = typeof it.startDate === 'number' ? new Date(it.startDate) : null
    if (!title || !start || isNaN(start.getTime())) continue
    if (!windowCheck(start, now, maxOut, stats)) continue
    out.push({
      title,
      starts_at: start.toISOString(),
      portland_date: portlandDate(start),
      event_url: typeof it.fullUrl === 'string' ? resolveUrl(it.fullUrl, origin) : pageUrl,
      image: typeof it.assetUrl === 'string' ? it.assetUrl : null,
      description: typeof it.excerpt === 'string' ? stripTags(it.excerpt).slice(0, 400) || null : null,
      soldOut,
    })
  }
  return out
}

// One-hop link hunt: find the most calendar-ish same-host link on the page.
function huntEventsLink(html: string, pageUrl: string): string | null {
  const base = new URL(pageUrl)
  const re = /<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]{0,120}?)<\/a>/gi
  const KEYWORDS = /(events?|calendar|shows?|schedule|upcoming)/i
  let best: { url: string; score: number } | null = null
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    let url: URL
    try { url = new URL(m[1], base) } catch { continue }
    if (url.host !== base.host) continue
    if (url.pathname === base.pathname) continue
    const pathHit = KEYWORDS.test(url.pathname)
    const textHit = KEYWORDS.test(stripTags(m[2]))
    if (!pathHit && !textHit) continue
    // Prefer path matches, then shorter paths (closer to a root calendar page).
    const score = (pathHit ? 100 : 0) + (textHit ? 10 : 0) - url.pathname.length
    if (!best || score > best.score) best = { url: url.href, score }
  }
  return best?.url ?? null
}

// Strip ONLY non-content blocks (script/style/noscript/svg + comments). Do NOT
// strip <nav>/<header>/<footer>: many venue themes (Mississippi Studios, confirmed)
// render the show list inside hero/header markup, so stripping them handed the AI a
// page with every event removed — and the non-greedy regex was unsafe on nested
// tags anyway. The AI prompt already instructs ignoring nav/footer junk.
function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, AI_TEXT_CAP)
}

function ogMeta(html: string, property: string): string | null {
  const re1 = new RegExp(`<meta[^>]*property\\s*=\\s*["']${property}["'][^>]*content\\s*=\\s*["']([^"']+)["']`, 'i')
  const re2 = new RegExp(`<meta[^>]*content\\s*=\\s*["']([^"']+)["'][^>]*property\\s*=\\s*["']${property}["']`, 'i')
  return html.match(re1)?.[1] ?? html.match(re2)?.[1] ?? null
}

function metaName(html: string, name: string): string | null {
  const re1 = new RegExp(`<meta[^>]*name\\s*=\\s*["']${name}["'][^>]*content\\s*=\\s*["']([^"']+)["']`, 'i')
  const re2 = new RegExp(`<meta[^>]*content\\s*=\\s*["']([^"']+)["'][^>]*name\\s*=\\s*["']${name}["']`, 'i')
  return html.match(re1)?.[1] ?? html.match(re2)?.[1] ?? null
}

// Per-event detail-page enrichment (import time only, NO AI here): fetch the
// event's own page and pull a description by priority — Event JSON-LD description
// → og:description / meta description → nothing. Opportunistically grab JSON-LD /
// og:image while there when the event has no poster.
async function enrichFromDetailPage(fetcher: PageFetcher, eventUrl: string): Promise<{ description: string | null; image: string | null }> {
  const page = await fetcher.get(eventUrl)
  if (!page || page.status !== 200) return { description: null, image: null }
  const html = page.text
  let description: string | null = null
  let image: string | null = null
  const rawEvents: Record<string, unknown>[] = []
  for (const block of extractJsonLdBlocks(html)) collectEvents(block, rawEvents)
  for (const ev of rawEvents) {
    if (!description && typeof ev.description === 'string' && ev.description.trim()) {
      description = stripTags(ev.description).slice(0, 400) || null
    }
    if (!image) image = pickImage(ev.image)
    if (description && image) break
  }
  if (!description) {
    const og = ogMeta(html, 'og:description') ?? metaName(html, 'description')
    if (og) description = decodeEntities(og).trim().slice(0, 400) || null
  }
  if (!image) image = ogMeta(html, 'og:image')
  return { description, image: image ? resolveUrl(image, eventUrl) : null }
}

// AI text fallback. Returns [] when the page genuinely has no events — never invents.
// jsonFeed=true marks the input as a raw JSON calendar feed rather than page text.
async function aiExtractEvents(pageText: string, pageUrl: string, now: number, maxOut: number, jsonFeed = false, stats?: WindowStats): Promise<ScrapedEvent[]> {
  const ANTHROPIC_KEY = Deno.env.get('ANTHROPIC_API_KEY')
  if (!ANTHROPIC_KEY) throw new Error('ANTHROPIC_API_KEY secret not set')

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: EXTRACT_MODEL,
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `Today is ${portlandToday()} in Portland, Oregon. The following is the readable text of an events web page (${pageUrl}). ${jsonFeed ? "The input is a JSON feed from a venue's calendar system — extract the events from it. " : ''}Extract every distinct UPCOMING event as a JSON array — respond with ONLY the JSON array, no markdown fences, no commentary:

[{"title": string, "date": "YYYY-MM-DD", "time": "HH:mm" | null, "venue_name": string | null, "description": string | null, "image_url": string | null, "sold_out": boolean}]

Rules:
- Only real events — no nav/footer/membership/newsletter junk.
- description ≤ 2 sentences.
- Dates without a year roll FORWARD to the next future occurrence from today.
- Skip anything without a discernible calendar date.
- Mark sold_out true only if the page explicitly says the event is sold out.
- If the page has no events, return [] — never invent events.`,
      }],
    }),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Anthropic API error ${res.status}: ${errText.slice(0, 200)}`)
  }
  const data = await res.json()
  const text = data.content?.[0]?.text ?? ''
  let parsed: unknown
  try { parsed = JSON.parse(text.replace(/```json|```/g, '').trim()) } catch {
    throw new Error(`AI response was not valid JSON: ${text.slice(0, 200)}`)
  }
  if (!Array.isArray(parsed)) return []

  const mapped: ScrapedEvent[] = []
  for (const ev of parsed as Record<string, unknown>[]) {
    const { title, soldOut: titleSold } = detectSoldOut(typeof ev.title === 'string' ? ev.title.trim() : '')
    const date = typeof ev.date === 'string' ? ev.date.trim() : ''
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue // discard rows without a parseable date
    const time = typeof ev.time === 'string' && /^\d{2}:\d{2}$/.test(ev.time) ? ev.time : null
    const start = ptTimestamp(date, time)
    if (!start) continue
    if (!windowCheck(start, now, maxOut, stats)) continue
    mapped.push({
      title,
      soldOut: titleSold || ev.sold_out === true,
      timeTbd: timeUnknown(time),
      starts_at: start.toISOString(),
      portland_date: portlandDate(start),
      event_url: pageUrl,
      image: typeof ev.image_url === 'string' && ev.image_url.trim() ? resolveUrl(ev.image_url, pageUrl) : null,
      description: typeof ev.description === 'string' ? ev.description.trim().slice(0, 400) || null : null,
      ...(typeof ev.venue_name === 'string' && ev.venue_name.trim() ? { _venue_name: ev.venue_name.trim() } : {}),
    })
  }
  return mapped
}

// Rewrite a scraped description into Plaster's own voice — applied to EVERY
// description the pipeline ingests (JSON-LD, endpoint probes, AI fallback output),
// at the pre-insert point. Hardcoded cheap tier (NOT EXTRACT_MODEL). Empty or
// failed rewrite → null (the info panel handles null) — never the verbatim source.
const REWRITE_MODEL = 'claude-haiku-4-5-20251001'

// Returns { text } on success; { text: null, error } on FAILURE — the stored
// description stays null either way (never verbatim source), but failures must be
// visible upstream: an out-of-credit run must not look like an empty feed.
async function rewriteDescription(sourceText: string | null, eventTitle: string, venueName: string): Promise<{ text: string | null; error?: string }> {
  if (!sourceText || !sourceText.trim()) return { text: null } // no source prose → no call, no failure
  const ANTHROPIC_KEY = Deno.env.get('ANTHROPIC_API_KEY')
  if (!ANTHROPIC_KEY) return { text: null, error: 'ANTHROPIC_API_KEY secret not set' }
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: REWRITE_MODEL,
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `Rewrite this event description in 1–3 sentences for a Portland events app with a warm, plainspoken, slightly playful voice. STRICT GROUNDING: use ONLY facts present in the source text (names, genres, prices, ages, times) — never add, embellish, or guess anything not stated. Do not copy phrases of 5+ consecutive words from the source. If the source has no real descriptive content, return an empty string. Respond with ONLY the rewritten description (or empty), no quotes, no commentary.

Event: ${eventTitle}${venueName ? ` at ${venueName}` : ''}
Source text: ${sourceText.slice(0, 1500)}`,
        }],
      }),
    })
    if (!res.ok) {
      let detail = ''
      try {
        const j = await res.json()
        detail = j?.error?.message ?? j?.error?.type ?? ''
      } catch { /* non-JSON error body */ }
      return { text: null, error: `${res.status}${detail ? ` ${String(detail).slice(0, 140)}` : ''}` }
    }
    const data = await res.json()
    const text = (data.content?.[0]?.text ?? '').replace(/^["'\s]+|["'\s]+$/g, '').trim()
    return { text: text || null }
  } catch (e) { return { text: null, error: e instanceof Error ? e.message : String(e) } }
}

// Best-effort EXIF/metadata strip: decode + re-encode drops all embedded
// metadata. Time-guarded and fail-open — on any error, timeout, or unsupported
// format the caller keeps the original bytes, so ingestion is never blocked or
// slowed. Returns null to signal "use the original bytes".
const EXIF_STRIP_BUDGET_MS = 1500
// Per-run tally of metadata-strip outcomes (reset at the start of each request).
// When any image fell back to original bytes, the run note flags it.
const exifStats = { stripped: 0, kept: 0 }
async function stripMetadataBestEffort(bytes: Uint8Array): Promise<Uint8Array | null> {
  try {
    return await Promise.race([
      (async () => {
        const img = await ScriptImage.decode(bytes)
        return await img.encodeJPEG(85)
      })(),
      new Promise<null>(resolve => setTimeout(() => resolve(null), EXIF_STRIP_BUDGET_MS)),
    ])
  } catch {
    return null
  }
}

// Re-host an image into posters/scrape/{uuid}.jpg. Sequential callers share a
// deadline (IMAGE_TOTAL_BUDGET_MS): past it, fall back to the remote URL so
// posters can never time out the whole request.
// deno-lint-ignore no-explicit-any
async function rehostImage(supabaseService: any, imageUrl: string | null, deadline: number): Promise<string | null> {
  if (!imageUrl) return null
  if (Date.now() > deadline) return imageUrl
  try {
    const imgRes = await fetch(imageUrl, {
      headers: { 'User-Agent': BOT_UA },
      signal: AbortSignal.timeout(Math.max(1000, Math.min(PAGE_TIMEOUT_MS, deadline - Date.now()))),
    })
    if (!imgRes.ok) return imageUrl
    const bytes = new Uint8Array(await imgRes.arrayBuffer())
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) return imageUrl
    // Best-effort metadata strip (decode + re-encode); fall back to original bytes.
    let outBytes = bytes
    let outType = imgRes.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
    const stripped = await stripMetadataBestEffort(bytes)
    if (stripped && stripped.byteLength > 0) { outBytes = stripped; outType = 'image/jpeg'; exifStats.stripped++ }
    else { exifStats.kept++ } // stored original bytes — metadata not stripped this time
    const path = `scrape/${crypto.randomUUID()}.jpg`
    const { error: upErr } = await supabaseService.storage
      .from('posters').upload(path, outBytes, { contentType: outType, upsert: false })
    if (upErr) return imageUrl
    return supabaseService.storage.from('posters').getPublicUrl(path).data.publicUrl
  } catch { return imageUrl }
}

// Dedupe index for a venue: ANY-status events from yesterday onward. Exact
// normalized keys PLUS per-Portland-date normalized titles, so retitled twins
// ("Carl & Wes" vs "AN EVENING WITH, CARL & WES: …") are caught by similarity
// while distinct same-night events (3:30pm mic vs 8pm show, similarity ~0) stay safe.
interface DedupeIndex {
  keys: Set<string> // exact `${portland_date}|${normalized title}`
  byDate: Map<string, string[]> // portland_date → normalized titles that day
  // Coverage high-water mark: the venue's max starts_at over pending/published
  // (visibility only — dedupe remains the overlap protection).
  maxStartsAt: string | null
}

const DUP_SIMILARITY_THRESHOLD = 0.8

// deno-lint-ignore no-explicit-any
async function existingIndex(supabaseService: any, venueId: string, now: number): Promise<DedupeIndex> {
  const { data: existing } = await supabaseService
    .from('events')
    .select('title, starts_at, status')
    .eq('venue_id', venueId)
    .gte('starts_at', new Date(now - 24 * 60 * 60 * 1000).toISOString())
  const idx: DedupeIndex = { keys: new Set(), byDate: new Map(), maxStartsAt: null }
  for (const e of (existing ?? []) as Array<{ title: string; starts_at: string; status: string }>) {
    addToIndex(idx, portlandDate(new Date(e.starts_at)), e.title)
    if ((e.status === 'pending' || e.status === 'published') && (!idx.maxStartsAt || e.starts_at > idx.maxStartsAt)) {
      idx.maxStartsAt = e.starts_at
    }
  }
  return idx
}

function addToIndex(idx: DedupeIndex, date: string, title: string) {
  const norm = normalizeName(title)
  idx.keys.add(`${date}|${norm}`)
  if (!idx.byDate.has(date)) idx.byDate.set(date, [])
  idx.byDate.get(date)!.push(norm)
}

// Duplicate = exact key match OR same venue+date with title similarity ≥ threshold
// (nameSimilarity's containment rule yields 0.9 for retitled twins).
function isDuplicate(idx: DedupeIndex, date: string, title: string): boolean {
  const norm = normalizeName(title)
  if (idx.keys.has(`${date}|${norm}`)) return true
  const titles = idx.byDate.get(date)
  if (titles) {
    for (const t of titles) {
      if (nameSimilarity(norm, t) >= DUP_SIMILARITY_THRESHOLD) return true
    }
  }
  return false
}

// Ad-hoc extraction pipeline for one page: JSON-LD → endpoint probes → (caller
// handles the link-hunt hop) → AI is also caller-driven. Returns events + method.
async function extractFromPage(fetcher: PageFetcher, url: string, html: string, now: number, maxOut: number, stats?: WindowStats):
  Promise<{ events: ScrapedEvent[]; method: string }> {
  const jsonld = mapJsonLdEvents(html, url, now, maxOut, stats)
  if (jsonld.length > 0) return { events: jsonld, method: 'jsonld' }
  const origin = new URL(url).origin
  const tribe = await probeTribe(fetcher, origin, now, maxOut, stats)
  if (tribe.length > 0) return { events: tribe, method: 'wp-tribe' }
  const sq = await probeSquarespace(fetcher, url, now, maxOut, stats)
  if (sq.length > 0) return { events: sq, method: 'squarespace' }
  return { events: [], method: 'none' }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  exifStats.stripped = 0; exifStats.kept = 0

  // ── JWT + is_admin check (admin ONLY — not ingester) ─────────────────────
  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }
  const token = authHeader.replace('Bearer ', '')

  const supabaseService = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: { user }, error: authError } = await supabaseService.auth.getUser(token)
  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }

  const { data: profile } = await supabaseService
    .from('profiles').select('is_admin').eq('id', user.id).single()
  if (!profile?.is_admin) {
    return new Response(JSON.stringify({ error: 'Forbidden: admin only' }), {
      status: 403, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }

  try {
    const body = await req.json().catch(() => ({}))
    const now = Date.now()

    // ═══ VENUE ENRICHMENT MODE: draft a venue from its site, NO inserts ══════
    if (typeof body.enrichVenueFromUrl === 'string' && body.enrichVenueFromUrl.trim()) {
      const url = ensureScheme(body.enrichVenueFromUrl)
      const fetcher = new PageFetcher()
      const page = await fetcher.get(url)
      if (!page || page.status !== 200) throw new Error(`page fetch ${page?.status ?? 'failed'}`)
      const html = page.text
      const origin = new URL(url).origin
      const notes: string[] = [...fetcher.notes]

      // name: og:site_name → JSON-LD Organization/Place name → cleaned <title>
      const ogSiteName = ogMeta(html, 'og:site_name')
      let name: string | null = ogSiteName ? decodeEntities(ogSiteName).trim() : null
      if (!name) {
        for (const block of extractJsonLdBlocks(html)) {
          const stack = [block]
          while (stack.length && !name) {
            const node = stack.pop()
            if (Array.isArray(node)) { stack.push(...node); continue }
            if (!node || typeof node !== 'object') continue
            const obj = node as Record<string, unknown>
            const t = obj['@type']
            const typeStr = Array.isArray(t) ? t.join(' ') : String(t ?? '')
            if (/Organization|Place|LocalBusiness|MusicVenue/i.test(typeStr) && typeof obj.name === 'string') {
              name = obj.name.trim()
            }
            if (Array.isArray(obj['@graph'])) stack.push(obj['@graph'])
          }
          if (name) break
        }
      }
      if (!name) {
        const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
        if (t) name = stripTags(t).split(/\s*[|–—·-]\s+/)[0].trim() || null
      }

      // instagram: first PROFILE link (exclude /p/, /reel(s)/, /explore/, /stories/…)
      let instagram: string | null = null
      const igRe = /instagram\.com\/([A-Za-z0-9_.]+)/gi
      let igm: RegExpExecArray | null
      while ((igm = igRe.exec(html)) !== null) {
        const handle = igm[1].replace(/\.$/, '')
        if (/^(p|reel|reels|explore|stories|accounts|share)$/i.test(handle)) continue
        instagram = `https://instagram.com/${handle}`
        break
      }

      // address: JSON-LD PostalAddress → street-pattern scan of page text
      let address: string | null = null
      for (const block of extractJsonLdBlocks(html)) {
        const stack = [block]
        while (stack.length && !address) {
          const node = stack.pop()
          if (Array.isArray(node)) { stack.push(...node); continue }
          if (!node || typeof node !== 'object') continue
          const obj = node as Record<string, unknown>
          const addr = obj.address as Record<string, unknown> | string | undefined
          if (typeof addr === 'string' && addr.trim()) address = addr.trim()
          else if (addr && typeof addr === 'object' && typeof addr.streetAddress === 'string') {
            address = [addr.streetAddress, addr.addressLocality, addr.addressRegion]
              .filter(p => typeof p === 'string' && p).join(', ')
          }
          if (Array.isArray(obj['@graph'])) stack.push(obj['@graph'])
        }
        if (address) break
      }
      if (!address) {
        const text = htmlToText(html)
        const m = text.match(/\b\d{2,5}\s+(?:[NSEW]{1,2}\.?\s+)?[A-Za-z0-9'.]+(?:\s+[A-Za-z0-9'.]+){0,3}\s+(?:St(?:reet)?|Ave(?:nue)?|Blvd|Boulevard|R(?:oa)?d|Way|Dr(?:ive)?|Pl(?:ace)?|L(?:a)?ne?)\b\.?(?:,?\s*(?:Portland|OR)[^.]{0,15})?/i)
        if (m) address = m[0].trim()
      }

      // geocode (server-side, MAPBOX_TOKEN secret) — same flow the importer uses
      let location_lat: number | null = null
      let location_lng: number | null = null
      if (address) {
        const MAPBOX_TOKEN = Deno.env.get('MAPBOX_TOKEN')
        if (!MAPBOX_TOKEN) {
          notes.push('MAPBOX_TOKEN secret not set — skipped geocode (set via supabase secrets)')
        } else {
          try {
            const plain = `${address}, Portland, OR`
            const q = encodeURIComponent(plain)
            // types=address,poi, and then the house number has to come back
            // unchanged. Without both, a street Mapbox cannot place is
            // answered with the centroid of the city, and the venue is pinned
            // downtown on top of every other venue that failed the same way.
            // That is what migration 136 had to undo.
            const geoRes = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${q}.json?access_token=${MAPBOX_TOKEN}&country=US&limit=1&types=address,poi&proximity=-122.6784,45.5051`, {
              signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
            })
            const geo = await geoRes.json()
            const feature = geo?.features?.[0]
            const center = feature?.center
            if (Array.isArray(center) && center.length === 2) {
              const [lng, lat] = center
              const inRegion = lat > 41.9 && lat < 46.4 && lng > -124.6 && lng < -116.4
              const precise = (feature.place_type ?? []).some((t: string) => t === 'address' || t.startsWith('poi'))
              const wantNumber = plain.trim().match(/^(\d+)\b/)?.[1]
              // No house number in the address means nothing to verify
              // against, and a bare street name geocodes to that street's
              // centroid. Leave the venue unpinned rather than guess.
              if (inRegion && precise && wantNumber && String(feature.address ?? '') === wantNumber) {
                location_lng = lng; location_lat = lat
              } else {
                notes.push(`geocode rejected (${feature.place_name ?? 'no match'}) — venue left without a map pin`)
              }
            }
          } catch { notes.push('geocode failed') }
        }
      }

      return new Response(JSON.stringify({
        venueDraft: { name, website: origin, instagram, address, location_lat, location_lng },
        notes,
      }), { headers: { 'Content-Type': 'application/json', ...corsHeaders } })
    }

    // ═══ RELINK-ORPHANS MODE: convert parked orphans into pending events ══════
    // { relinkOrphans: { venueId, forceAll?, orphanIds? } } — fuzzy-match open
    // orphans' raw_venue_name against the venue (≥ threshold), or take them all
    // when forceAll (admin explicitly assigned a group, optionally scoped by ids).
    // Matches run the FULL insert pipeline: dedupe (incl. similarity), image
    // re-host, voice rewrite, status='pending'. Duplicates → discarded.
    if (body.relinkOrphans && typeof body.relinkOrphans.venueId === 'string') {
      const { venueId, forceAll, orphanIds } = body.relinkOrphans as { venueId: string; forceAll?: boolean; orphanIds?: string[] }
      const { data: venue } = await supabaseService.from('venues').select('id, name').eq('id', venueId).single()
      if (!venue) throw new Error('relink: venue not found')

      let oq = supabaseService.from('ingest_orphans').select('*').eq('status', 'open')
      if (Array.isArray(orphanIds) && orphanIds.length > 0) oq = oq.in('id', orphanIds)
      const { data: orphans, error: oErr } = await oq
      if (oErr) throw oErr

      interface OrphanRow {
        id: string; title: string; starts_at: string; raw_venue_name: string | null
        image_url: string | null; description: string | null; source_url: string | null
        event_url: string | null; sold_out: boolean | null; confidence: number | null
      }
      const matches = ((orphans ?? []) as OrphanRow[]).filter(o =>
        forceAll === true || (o.raw_venue_name && nameSimilarity(o.raw_venue_name, venue.name) >= VENUE_AUTOMATCH_THRESHOLD),
      )

      const idx = await existingIndex(supabaseService, venueId, now)
      const imageDeadline = Date.now() + IMAGE_TOTAL_BUDGET_MS
      let linked = 0, duplicates = 0
      for (const o of matches) {
        const pDate = portlandDate(new Date(o.starts_at))
        if (isDuplicate(idx, pDate, o.title)) {
          duplicates++
          await supabaseService.from('ingest_orphans')
            .update({ status: 'discarded', linked_venue_id: venueId })
            .eq('id', o.id)
          continue
        }
        addToIndex(idx, pDate, o.title)
        const posterUrl = await rehostImage(supabaseService, o.image_url, imageDeadline)
        const rw = await rewriteDescription(o.description, o.title, venue.name)
        const { data: insData, error: insErr } = await supabaseService.from('events').insert({
          venue_id: venueId,
          title: o.title,
          category: 'Live Music',
          poster_url: posterUrl,
          starts_at: o.starts_at,
          description: rw.text,
          view_count: 0,
          like_count: 0,
          status: 'pending', // explicit — service role bypasses the 063 trigger
          sold_out: o.sold_out ?? false,
          created_by: user.id, // the relinking admin
          source_url: o.event_url || o.source_url,
          ai_confidence: o.confidence ?? CONFIDENCE_AI,
        }).select('id').single()
        if (insErr) throw new Error(`relink insert: ${insErr.message}`)
        linked++
        await supabaseService.from('ingest_orphans')
          .update({ status: 'linked', linked_venue_id: venueId, linked_event_id: insData.id })
          .eq('id', o.id)
      }

      const { count: remaining } = await supabaseService
        .from('ingest_orphans').select('*', { count: 'exact', head: true }).eq('status', 'open')

      return new Response(JSON.stringify({ relink: { linked, duplicates, remaining: remaining ?? 0 } }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // ═══ AD-HOC MODE: paste any event page URL ═══════════════════════════════
    if (typeof body.adhocUrl === 'string' && body.adhocUrl.trim()) {
      const adhocUrl = ensureScheme(body.adhocUrl)
      const forcedVenueId: string | null = typeof body.venueId === 'string' && body.venueId ? body.venueId : null
      const dryRun: boolean = body.dryRun === true
      const postedEvents: AdhocEvent[] | null = Array.isArray(body.events) ? body.events : null
      // Configurable ingest horizon for this request (UI sends maxDays; default 120)
      const horizonDays = clampDays(body.maxDays)
      const maxOut = now + horizonDays * 24 * 60 * 60 * 1000

      // ── Import step: insert the posted-back selection (no re-parse/AI) ──
      if (!dryRun && postedEvents) {
        let inserted = 0, skipped = 0, parked = 0
        let rewriteFailures = 0
        let rewriteError: string | undefined
        let enrichTried = 0, enriched = 0
        const imageDeadline = Date.now() + IMAGE_TOTAL_BUDGET_MS
        // Detail-page enrichment gets its own budget: selected count + 2, capped.
        const detailFetcher = new PageFetcher(Math.min(postedEvents.length + 2, 25))
        const idxByVenue = new Map<string, DedupeIndex>()
        for (const ev of postedEvents.slice(0, MAX_ADHOC_EVENTS)) {
          if (!ev.title || !ev.starts_at) { skipped++; continue }
          const venueId = ev.venue_id || forcedVenueId
          if (!venueId) {
            // ORPHAN QUEUE: unknown venue → park instead of drop. Raw extraction
            // verbatim — remote image_url not rehosted, description NOT rewritten;
            // both happen at relink when the venue exists.
            const { error: orphErr } = await supabaseService.from('ingest_orphans').insert({
              title: ev.title.trim(),
              starts_at: ev.starts_at,
              raw_venue_name: ev.venue_name ?? null,
              image_url: ev.image ?? null,
              description: ev.description ?? null,
              source_url: adhocUrl,
              event_url: ev.event_url ?? null,
              sold_out: ev.soldOut ?? false,
          time_tbd: ev.timeTbd ?? false,
              confidence: typeof ev.confidence === 'number' ? ev.confidence : CONFIDENCE_AI,
              created_by: user.id,
            })
            if (orphErr) throw new Error(`park orphan: ${orphErr.message}`)
            parked++
            continue
          }
          if (!idxByVenue.has(venueId)) idxByVenue.set(venueId, await existingIndex(supabaseService, venueId, now))
          const idx = idxByVenue.get(venueId)!
          const pDate = portlandDate(new Date(ev.starts_at))
          if (isDuplicate(idx, pDate, ev.title)) { skipped++; continue }
          addToIndex(idx, pDate, ev.title)

          // Detail-page enrichment: only when the listing gave no description and
          // the event has its own page (no AI in this step).
          let description = ev.description ?? null
          let image = ev.image ?? null
          if ((!description || !description.trim()) && ev.event_url && ev.event_url !== adhocUrl) {
            enrichTried++
            const det = await enrichFromDetailPage(detailFetcher, ev.event_url)
            if (det.description) { description = det.description; enriched++ }
            if (!image && det.image) image = det.image
          }

          const posterUrl = await rehostImage(supabaseService, image, imageDeadline)
          const rw = await rewriteDescription(description, ev.title, ev.venue_name ?? '')
          if (rw.error) { rewriteFailures++; rewriteError ??= rw.error }
          const { error: insErr } = await supabaseService.from('events').insert({
            venue_id: venueId,
            title: ev.title.trim(),
            category: 'Live Music',
            poster_url: posterUrl,
            starts_at: ev.starts_at,
            description: rw.text,
            view_count: 0,
            like_count: 0,
            status: 'pending', // explicit — service role bypasses the 063 trigger
            sold_out: ev.soldOut ?? false,
          time_tbd: ev.timeTbd ?? false,
            created_by: user.id,
            source_url: ev.event_url || adhocUrl,
            ai_confidence: typeof ev.confidence === 'number' ? ev.confidence : CONFIDENCE_AI,
          })
          if (insErr) throw new Error(`insert: ${insErr.message}`)
          inserted++
        }
        return new Response(JSON.stringify({
          adhoc: {
            url: adhocUrl, inserted, skipped,
            ...(parked ? { parked } : {}),
            ...(enrichTried ? { enriched, enrichTried } : {}),
            ...(rewriteFailures ? { rewriteFailures, rewriteError } : {}),
          },
        }), { headers: { 'Content-Type': 'application/json', ...corsHeaders } })
      }

      // ── Parse step: JSON-LD → probes → one-hop hunt → AI → empty ──
      const fetcher = new PageFetcher()
      const page = await fetcher.get(adhocUrl)
      if (!page || page.status !== 200) throw new Error(`page fetch ${page?.status ?? 'failed'}`)

      let sourcePage = adhocUrl
      let html = page.text
      let scraped: ScrapedEvent[] = []
      let method = 'none'
      let confidence = CONFIDENCE_STRUCTURED
      // Tally events parsed-but-dropped by the horizon across every path so a
      // far-future-only page reads "found 0 · 6 beyond horizon", not a failure.
      const windowStats: WindowStats = { beyondHorizon: 0, past: 0 }

      // Raw-JSON feed (e.g. a WP Tribe endpoint pasted directly): skip the HTML
      // paths and hand the pretty-printed JSON to the AI extractor.
      let jsonFeed: string | null = null
      const bodyTrim = page.text.trim()
      if (page.contentType.includes('application/json') || bodyTrim.startsWith('{') || bodyTrim.startsWith('[')) {
        try { jsonFeed = JSON.stringify(JSON.parse(bodyTrim), null, 2) } catch { /* not JSON — HTML paths below */ }
      }

      if (jsonFeed) {
        scraped = await aiExtractEvents(jsonFeed.slice(0, AI_TEXT_CAP), adhocUrl, now, maxOut, true, windowStats)
        method = 'json-feed'
        confidence = CONFIDENCE_AI
      } else {
        ;({ events: scraped, method } = await extractFromPage(fetcher, adhocUrl, html, now, maxOut, windowStats))

        // One-hop link hunt when the page itself yields nothing structured.
        if (scraped.length === 0) {
          const hunted = huntEventsLink(html, adhocUrl)
          if (hunted) {
            const huntedPage = await fetcher.get(hunted)
            if (huntedPage && huntedPage.status === 200) {
              const result = await extractFromPage(fetcher, hunted, huntedPage.text, now, maxOut, windowStats)
              if (result.events.length > 0) {
                scraped = result.events
                method = `${result.method} (hunted)`
                sourcePage = hunted
                html = huntedPage.text
              } else {
                // keep the hunted page as the AI target — it's the events page
                sourcePage = hunted
                html = huntedPage.text
              }
            }
          }
        }

        // AI text fallback — only after structured paths come up empty.
        if (scraped.length === 0) {
          scraped = await aiExtractEvents(htmlToText(html), sourcePage, now, maxOut, false, windowStats)
          confidence = CONFIDENCE_AI
          method = sourcePage === adhocUrl ? 'ai' : 'ai (hunted)'
        }
      }

      scraped = scraped.slice(0, MAX_ADHOC_EVENTS)

      // Poster fallback: page og:image when the event carries none.
      const pageOg = ogMeta(html, 'og:image')
      // Venue resolution: forced venueId, else FUZZY name match (never create) —
      // exact-normalized first, then similarity ≥ threshold auto-matches; below
      // threshold stays needsVenue but carries the best guess as a suggestion.
      const { data: allVenues } = await supabaseService.from('venues').select('id, name')
      const venueList = (allVenues ?? []) as Array<{ id: string; name: string }>
      const venueByNorm = new Map(venueList.map(v => [normalizeName(v.name), v]))

      function matchVenue(rawName: string): { match: { id: string; name: string } | null; suggestion: { id: string; name: string } | null } {
        const exact = venueByNorm.get(normalizeName(rawName))
        if (exact) return { match: exact, suggestion: null }
        let best: { v: { id: string; name: string }; score: number } | null = null
        for (const v of venueList) {
          const score = nameSimilarity(rawName, v.name)
          if (!best || score > best.score) best = { v, score }
        }
        if (best && best.score >= VENUE_AUTOMATCH_THRESHOLD) return { match: best.v, suggestion: null }
        if (best && best.score >= 0.5) return { match: null, suggestion: best.v }
        return { match: null, suggestion: null }
      }

      const adhocEvents: AdhocEvent[] = scraped.map(ev => {
        const rawVenueName = ev._venue_name ?? null
        let venue_id: string | null = forcedVenueId
        let venue_name: string | null = rawVenueName
        let suggestion: { id: string; name: string } | null = null
        if (!venue_id && rawVenueName) {
          const { match, suggestion: sugg } = matchVenue(rawVenueName)
          if (match) { venue_id = match.id; venue_name = match.name }
          else suggestion = sugg
        }
        return {
          ...ev,
          image: ev.image ?? pageOg,
          venue_id,
          venue_name,
          needsVenue: !venue_id,
          confidence,
          ...(suggestion ? { suggested_venue_id: suggestion.id, suggested_venue_name: suggestion.name } : {}),
        }
      })

      // Dedupe annotation (per resolved venue) — exact key OR title similarity
      const idxByVenue = new Map<string, DedupeIndex>()
      let wouldInsert = 0
      const annotated = [] as Array<AdhocEvent & { duplicate: boolean }>
      for (const ev of adhocEvents) {
        let duplicate = false
        let venueLatest: string | null = null
        if (ev.venue_id) {
          if (!idxByVenue.has(ev.venue_id)) idxByVenue.set(ev.venue_id, await existingIndex(supabaseService, ev.venue_id, now))
          const idx = idxByVenue.get(ev.venue_id)!
          venueLatest = idx.maxStartsAt
          duplicate = isDuplicate(idx, ev.portland_date, ev.title)
          if (!duplicate) { addToIndex(idx, ev.portland_date, ev.title); wouldInsert++ }
        }
        annotated.push({ ...ev, duplicate, venue_latest: venueLatest })
      }

      if (dryRun) {
        return new Response(JSON.stringify({
          adhoc: {
            url: adhocUrl, sourcePage, method, found: annotated.length, wouldInsert, events: annotated, notes: fetcher.notes,
            ...(windowStats.beyondHorizon ? { beyondHorizon: windowStats.beyondHorizon } : {}),
            ...(windowStats.past ? { past: windowStats.past } : {}),
            horizonLabel: horizonLabel(horizonDays),
          },
        }), { headers: { 'Content-Type': 'application/json', ...corsHeaders } })
      }

      // Real run without a posted selection: insert every resolved, non-dup event
      let inserted = 0, skipped = 0
      let rewriteFailures = 0
      let rewriteError: string | undefined
      const imageDeadline = Date.now() + IMAGE_TOTAL_BUDGET_MS
      for (const ev of annotated) {
        if (ev.needsVenue || ev.duplicate) { skipped++; continue }
        const posterUrl = await rehostImage(supabaseService, ev.image, imageDeadline)
        const rw = await rewriteDescription(ev.description, ev.title, ev.venue_name ?? '')
        if (rw.error) { rewriteFailures++; rewriteError ??= rw.error }
        const { error: insErr } = await supabaseService.from('events').insert({
          venue_id: ev.venue_id,
          title: ev.title,
          category: 'Live Music',
          poster_url: posterUrl,
          starts_at: ev.starts_at,
          description: rw.text,
          view_count: 0,
          like_count: 0,
          status: 'pending',
          sold_out: ev.soldOut ?? false,
          time_tbd: ev.timeTbd ?? false,
          created_by: user.id,
          source_url: ev.event_url || sourcePage,
          ai_confidence: ev.confidence,
        })
        if (insErr) throw new Error(`insert: ${insErr.message}`)
        inserted++
      }
      return new Response(JSON.stringify({
        adhoc: {
          url: adhocUrl, sourcePage, method, inserted, skipped, notes: fetcher.notes,
          ...(rewriteFailures ? { rewriteFailures, rewriteError } : {}),
          ...(windowStats.beyondHorizon ? { beyondHorizon: windowStats.beyondHorizon } : {}),
          ...(windowStats.past ? { past: windowStats.past } : {}),
          horizonLabel: horizonLabel(horizonDays),
        },
      }), { headers: { 'Content-Type': 'application/json', ...corsHeaders } })
    }

    // ═══ REGISTERED-SOURCES MODE (unchanged behavior) ════════════════════════
    const sourceId: string | undefined = body.sourceId
    const all: boolean = body.all === true
    const dryRun: boolean = body.dryRun === true

    if (!sourceId && !all) {
      return new Response(JSON.stringify({ error: 'Pass adhocUrl, enrichVenueFromUrl, sourceId, or all:true' }), {
        status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    let q = supabaseService
      .from('venue_sources')
      .select('id, venue_id, source_url, source_type, default_category, enabled, horizon_days, venues(name)')
      .eq('enabled', true)
      .eq('source_type', 'jsonld')
    if (sourceId) q = q.eq('id', sourceId)
    const { data: sources, error: srcError } = await q
    if (srcError) throw srcError

    const results: SourceResult[] = []

    for (const src of sources ?? []) {
      const venueName = (src as unknown as { venues: { name: string } | null }).venues?.name ?? '(unknown venue)'
      // Normalize at run time so a source saved without a scheme can't silently
      // fail on every nightly run.
      const srcUrl = ensureScheme(src.source_url)
      const result: SourceResult = { sourceId: src.id, venue: venueName, url: srcUrl, found: 0 }
      results.push(result)

      try {
        // 1. Fetch + structured extraction: JSON-LD → wp-tribe → squarespace.
        // NO link-hunt and NO AI fallback for unattended runs — registered URLs
        // should be the events page itself, and unattended AI burns money silently.
        const fetcher = new PageFetcher()
        const pageRes = await fetcher.get(srcUrl)
        if (!pageRes || pageRes.status !== 200) throw new Error(`page fetch ${pageRes?.status ?? 'failed'}`)
        // Per-source ingest horizon (venue_sources.horizon_days, default 120)
        const srcDays = clampDays(src.horizon_days)
        const maxOutSrc = now + srcDays * 24 * 60 * 60 * 1000
        const windowStats: WindowStats = { beyondHorizon: 0, past: 0 }
        const { events: mapped, method } = await extractFromPage(fetcher, srcUrl, pageRes.text, now, maxOutSrc, windowStats)
        result.found = mapped.length
        if (windowStats.beyondHorizon) result.beyondHorizon = windowStats.beyondHorizon
        if (windowStats.past) result.past = windowStats.past

        // 2. Dedupe — venue + Portland date, exact normalized title OR similarity
        // ≥ threshold, against existing rows of ANY status AND within this batch.
        // Idempotent.
        const idx = await existingIndex(supabaseService, src.venue_id, now)
        const fresh: ScrapedEvent[] = []
        let skipped = 0
        for (const ev of mapped) {
          if (isDuplicate(idx, ev.portland_date, ev.title)) { skipped++; continue }
          addToIndex(idx, ev.portland_date, ev.title)
          fresh.push(ev)
        }

        // 3. Dry run: report only
        if (dryRun) {
          result.wouldInsert = fresh.length
          result.samples = fresh.slice(0, 3).map(e => ({ title: e.title, date: e.portland_date }))
          continue
        }

        // 4. Real run: detail-enrich (no AI) + re-host image + insert pending
        let inserted = 0
        let rewriteFailures = 0
        let rewriteError: string | undefined
        let enrichTried = 0, enriched = 0
        const imageDeadline = Date.now() + IMAGE_TOTAL_BUDGET_MS
        const detailFetcher = new PageFetcher(Math.min(fresh.length + 2, 25))
        for (const ev of fresh) {
          let description = ev.description
          let image = ev.image
          if ((!description || !description.trim()) && ev.event_url && ev.event_url !== srcUrl) {
            enrichTried++
            const det = await enrichFromDetailPage(detailFetcher, ev.event_url)
            if (det.description) { description = det.description; enriched++ }
            if (!image && det.image) image = det.image
          }
          const posterUrl = await rehostImage(supabaseService, image, imageDeadline)
          const rw = await rewriteDescription(description, ev.title, venueName)
          if (rw.error) { rewriteFailures++; rewriteError ??= rw.error }
          const { error: insErr } = await supabaseService.from('events').insert({
            venue_id: src.venue_id,
            title: ev.title,
            category: src.default_category,
            poster_url: posterUrl,
            starts_at: ev.starts_at,
            description: rw.text,
            view_count: 0,
            like_count: 0,
            // Service-role inserts BYPASS the 063 staging trigger — set explicitly:
            status: 'pending',
            sold_out: ev.soldOut ?? false,
          time_tbd: ev.timeTbd ?? false,
            created_by: user.id, // the calling admin, so review groups under them
            source_url: ev.event_url,
            ai_confidence: CONFIDENCE_STRUCTURED,
          })
          if (insErr) { result.error = `insert: ${insErr.message}`; break }
          inserted++
        }

        result.inserted = inserted
        result.skipped = skipped
        if (rewriteFailures) { result.rewriteFailures = rewriteFailures; result.rewriteError = rewriteError }
        if (enrichTried) { result.enriched = enriched; result.enrichTried = enrichTried }

        // 5. Stamp the source row (method + horizon discards + enrichment + rewrite failures)
        const horizonNote = windowStats.beyondHorizon ? ` · ${windowStats.beyondHorizon} beyond ${horizonLabel(srcDays)} horizon` : ''
        const pastNote = windowStats.past ? ` · ${windowStats.past} already past` : ''
        const enrichNote = enrichTried ? ` · enriched ${enriched}/${enrichTried} from detail pages` : ''
        const rwNote = rewriteFailures ? ` · descriptions failed: ${rewriteFailures} (${rewriteError})` : ''
        // Only noted when at least one image fell back to original (metadata-bearing) bytes.
        const exifNote = exifStats.kept ? ` · exif: ${exifStats.kept} kept(fallback)/${exifStats.stripped} stripped` : ''
        await supabaseService.from('venue_sources').update({
          last_run_at: new Date().toISOString(),
          last_run_note: `${method} · inserted ${inserted} · skipped ${skipped} · found ${result.found}${horizonNote}${pastNote}${enrichNote}${rwNote}${exifNote}`,
        }).eq('id', src.id)
      } catch (err) {
        // Per-source failure is a note, not a batch failure
        result.error = err instanceof Error ? err.message : String(err)
      }
    }

    return new Response(JSON.stringify({ results }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }
})
