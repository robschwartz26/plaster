// Builds the Spotify / YouTube / Google queries behind the poster-face discs.
//
// The thing that makes these searches good or bad is that an event TITLE is two
// different kinds of string wearing the same coat:
//
//   performer  "The Wood Brothers"   "Ali Wong Live"   "Ed Bennett Quintet"
//   event      "House Wednesdays"    "Trivia Night"    "Bingo"
//
// A genre word helps the first kind and actively hurts the second -- "House
// Wednesday band" was the bug that started this: it is a DJ night, not a band,
// and Google had to talk us out of our own query. What disambiguates an event
// title is not its genre but WHERE IT HAPPENS, and the venue was sitting right
// there on the event, unused. So: performers get a genre word, events get their
// venue and city, and nothing gets the word "band" by accident.
//
// Everything here is a pure function of the event so it can be checked against
// the real catalogue rather than argued about -- see scripts/check-search.ts.

export type Disc = 'spotify' | 'youtube' | 'google'

interface QueryEvent {
  title: string
  category: string
  venue_name?: string
  artist_name?: string | null
  // Set by the ingester, or by scripts/backfill-artist-name.mjs. When present
  // these are an ANSWER and the heuristics below defer to them entirely.
  title_kind?: 'performer' | 'occasion' | null
  recurrence_group_id?: string | null
}

// Strip what is about ATTENDING the show rather than the show itself. Kept
// narrow and literal: a parenthesis is only noise when we recognise the word
// inside it, so "The Holy Mountain (1973)" keeps the year that makes it findable
// while "Careful (4K Restoration)" loses the part that does not.
const NOISE: RegExp[] = [
  /\s*\([^)]*\bdoors?\b[^)]*\)/gi,
  /\s*\([^)]*\b(?:4k|restoration|remaster(?:ed)?|re-?release|reissue)\b[^)]*\)/gi,
  /\s*\([^)]*\b(?:early|late)\s+show\b[^)]*\)/gi,
  /\s*\(\s*(?:18|21)\s*\+?\s*(?:and\s+over|\+)?\s*\)/gi,
  /\s*\(\s*(?:free|sold\s*out|cancell?ed|postponed)\s*\)/gi,
  /\s*[-–—]\s*(?:early|late)\s+show!*\s*$/gi,
  /\s*\b(?:night|show|day)\s+[1-9]\b\s*$/gi,
  /\s*\bsold[\s-]?out\b\s*[:\-–]?\s*/gi,
  /\s*\[[^\]]*\]/g,
  /\s*\/\/.*$/,
  /\s+\bLive\s*$/,
]

// A support act is not what you want to hear on Spotify. Only split on words
// that unambiguously introduce one: never on "&" or a comma, which live inside
// real names (Hall & Oates, Earth, Wind & Fire).
const SUPPORT = /\s+(?:with|w\/|feat\.?|featuring|presents)\s+.*$/i
// "Free Throw - Moments Before The Wind Tour" -> "Free Throw"
const TOUR_TAIL = /\s*[-–—~:]\s*[^-–—~:]*\btour\b.*$/i
const LEAD_IN = /^(?:an?\s+evening\s+with|a\s+night\s+with)\s+/i

// Words that mean the title names an occasion, not a person.
const EVENT_WORDS = /\b(?:trivia|quiz|karaoke|bingo|market|swap|party|showcase|brunch|happy\s+hour|open\s+(?:mic|decks)|tournament|class(?:es)?|festival|fest|cruise|matinee|meetup|mixer|social|rave|night|nights|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|mondays?|tuesdays?)\b/i
// Categories that are an occasion by definition, whatever the title says.
const ALWAYS_EVENT = new Set(['Markets', 'Trivia', 'Karaoke', 'Festivals'])
// Categories where the title is normally a person or a band.
const PERFORMER_CATS = new Set(['Live Music', 'Jazz', 'Classical', 'Comedy'])

function stripNoise(s: string): string {
  let out = s
  for (const re of NOISE) out = out.replace(re, ' ')
  return out.replace(/\s{2,}/g, ' ').replace(/\s*[-–—:,]\s*$/, '').trim()
}

/** The title with attendance noise removed. Used for Google and for display. */
export function cleanTitle(e: QueryEvent): string {
  const raw = e.title || ''
  let t = stripNoise(raw)
  // "Da Tweekaz at The Get Down" -> "Da Tweekaz", but only when the tail really
  // is this event's venue, so "Live at Pompeii" survives intact.
  const venue = (e.venue_name || '').trim()
  if (venue.length > 3) {
    const esc = venue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    t = t.replace(new RegExp(`\\s+(?:at|@)\\s+(?:the\\s+)?${esc}\\s*$`, 'i'), '').trim()
  }
  return t || raw.trim()
}

/** Just the headliner: no support acts, no tour name. What a catalogue wants. */
export function headliner(e: QueryEvent): string {
  // A recorded act beats anything a regex can recover from a title -- it is
  // frequently a name the title never contained ("Night Vision" is DJ Kyle
  // Reese), which is the whole reason the column exists.
  const named = (e.artist_name || '').trim()
  if (named) return named
  let t = cleanTitle(e).replace(LEAD_IN, '')
  t = t.replace(TOUR_TAIL, '')
  t = t.replace(SUPPORT, '')
  t = t.replace(/\s*[-–—~:,]\s*$/, '').trim()
  return t || cleanTitle(e)
}

/**
 * Does this title name an occasion rather than a performer? Drives both the
 * query shape and which discs are worth showing at all.
 */
export function isEventShaped(e: QueryEvent): boolean {
  if (e.title_kind === 'occasion') return true
  if (e.title_kind === 'performer') return false
  const t = cleanTitle(e)
  if (ALWAYS_EVENT.has(e.category)) return true
  if (EVENT_WORDS.test(t)) return true
  // A night that repeats every week is a night, not a tour -- unless the
  // category says the title is a person (a comic can hold a weekly residency).
  if (e.recurrence_group_id && !PERFORMER_CATS.has(e.category)) return true
  return false
}

// Genre word for a performer search. No entry means the category never takes
// one. Notably absent: "band" as a catch-all, which is what produced
// "House Wednesday band" and "Hollywood Farmers Market band".
const GENRE: Record<string, string> = {
  'Live Music': 'band',
  'Jazz': 'jazz',
  'Classical': 'classical',
  'Dance': 'DJ',
  'Comedy': 'comedian',
  'Drag': 'drag performer',
  'Theater': 'play',
  'Burlesque': 'burlesque',
  'Film': 'film',
  'Art': 'artist',
  'Literary': 'author',
  'Spoken': 'poet',
}

const CITY = 'Portland'

// Categories that get a rail at all. Unknown categories get none, as before --
// a disc that searches for something we cannot describe is worse than no disc.
const KNOWN = new Set([
  'Live Music', 'Jazz', 'Classical', 'Dance', 'Comedy', 'Drag', 'Film', 'Theater',
  'Burlesque', 'Art', 'Literary', 'Spoken', 'Trivia', 'Karaoke', 'Festivals',
  'Markets', 'Other',
])
export function hasRail(category: string | null | undefined): boolean {
  return !!category && KNOWN.has(category)
}

/** Which discs are worth showing for this specific event. */
export function discsFor(e: QueryEvent): Disc[] {
  const cat = e.category
  if (!KNOWN.has(cat)) return []
  const musical = cat === 'Live Music' || cat === 'Jazz' || cat === 'Classical' || cat === 'Dance'
  const event = isEventShaped(e)
  const named = !!(e.artist_name || '').trim()
  // A catalogue search only makes sense for something with a catalogue. Looking
  // up "Trivia Night" on Spotify returns noise -- but a club night with a named
  // resident DJ is a different case, and that DJ does have a page.
  const searchable = !event || named
  const out: Disc[] = []
  if (musical && searchable) out.push('spotify')
  if (cat === 'Film' || ((cat === 'Comedy' || cat === 'Drag') && searchable) || (musical && searchable)) out.push('youtube')
  out.push('google')
  return out
}

export function spotifyQuery(e: QueryEvent): string {
  return headliner(e)
}

export function youtubeQuery(e: QueryEvent): string {
  const h = headliner(e)
  if (e.category === 'Film') return `${h} trailer`
  if (e.category === 'Comedy') return `${h} stand up`
  return h
}

/** Is the venue already named in the title? Farmers markets are their own venue. */
function venueRedundant(title: string, venue: string): boolean {
  if (!venue) return true
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const t = norm(title)
  const v = norm(venue)
  if (!v) return true
  return t.includes(v) || v.includes(t)
}

export function googleQuery(e: QueryEvent): string {
  const venue = (e.venue_name || '').trim()
  if (isEventShaped(e)) {
    // The occasion plus where it happens. Quoting holds the phrase together so
    // "House Wednesdays" is not scattered into house + Wednesday. But a quoted
    // phrase only helps while it is short enough to actually occur somewhere:
    // past a handful of words a verbatim match returns nothing, so a long
    // billing drops its support acts and the quotes come off.
    let t = cleanTitle(e)
    const long = t.split(/\s+/).length > 7
    if (long) t = t.replace(SUPPORT, '').replace(/\s*[-–—~:,]\s*$/, '').trim()
    const stillLong = t.split(/\s+/).length > 7
    const parts = [stillLong ? t : `"${t}"`]
    // "Hollywood Farmers Market" at Hollywood Farmers Market: saying it twice
    // narrows nothing and looks broken.
    if (!venueRedundant(t, venue)) parts.push(venue)
    parts.push(CITY)
    return parts.join(' ')
  }
  // A NAMED act is searched on its own. Someone tapping Google on a poster is
  // asking who this is, and pinning that to one venue biases the results
  // toward a ticket listing for a single night instead of the act itself.
  const named = (e.artist_name || '').trim()
  if (named) {
    const genre = GENRE[e.category]
    return genre ? `${named} ${genre}` : `${named} ${CITY}`
  }

  // With no named act the title is carrying the whole search, and a title very
  // often cannot: "Paint Your Own Holiday Cards" with a genre word appended
  // went looking for craft-kit designers and found three strangers. What it
  // needed was the brewery it is happening in. So anchor it, exactly as an
  // occasion is anchored -- the venue is the thing that makes a generic title
  // into a real search.
  const h = headliner(e)
  const parts = [h.split(/\s+/).length > 7 ? h : `"${h}"`]
  if (!venueRedundant(h, venue)) parts.push(venue)
  parts.push(CITY)
  return parts.join(' ')
}

export const HREF: Record<Disc, (q: string) => string> = {
  spotify: q => `https://open.spotify.com/search/${encodeURIComponent(q)}`,
  youtube: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  google: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
}

export function queryFor(e: QueryEvent, disc: Disc): string {
  return disc === 'spotify' ? spotifyQuery(e) : disc === 'youtube' ? youtubeQuery(e) : googleQuery(e)
}
