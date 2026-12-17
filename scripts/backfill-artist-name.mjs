#!/usr/bin/env node
//
// Backfill events.artist_name (and title_kind, once migration 154 is applied)
// by reading each event's title + description.
//
// WHY THIS EXISTS
// The poster-face search discs need to know whether a title names an ACT or an
// OCCASION. That was being guessed from the title with regexes, which agreed
// with a careful reading on only 2 of 6 genuinely ambiguous events. The answer
// is usually sitting in the description already:
//
//   title: "Night Vision"
//   desc : "DJ Kyle Reese is spinning a moody mix of goth, industrial..."
//
// No regex recovers "DJ Kyle Reese" from "Night Vision". A read of the
// description does. 599 of 600 sampled events have one, so no Vision pass and
// no re-reading of posters is needed -- this is text only, and cheap.
//
// SAFETY
//   - Dry run is the DEFAULT. Nothing is written without --apply.
//   - Every proposed change is printed, and written to a JSONL log, before any
//     database write happens. The log is what makes this reversible.
//   - An event that already has artist_name is skipped unless --force.
//   - Resumable: re-running skips rows that already have an answer.
//   - The service key is read from the environment, never from a file in the
//     repo and never from argv (argv is visible in `ps`).
//
// USAGE
//   node scripts/backfill-artist-name.mjs                  # dry run, whole catalogue
//   node scripts/backfill-artist-name.mjs --limit 40       # dry run, first 40
//   node scripts/backfill-artist-name.mjs --limit 40 --apply
//   node scripts/backfill-artist-name.mjs --apply          # the real thing
//
// Requires in the environment:
//   SUPABASE_SERVICE_KEY   (write access; not in .env.local by design)
//   ANTHROPIC_API_KEY      (read from .env.local if present)

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ---------------------------------------------------------------- arguments
const argv = process.argv.slice(2)
const APPLY = argv.includes('--apply')
const FORCE = argv.includes('--force')
// --unclassified: only rows with no title_kind yet (e.g. the low-confidence
// skips of an earlier run). Without it, classified occasions with no act are
// re-sent too, and pay for an answer they already have.
const UNCLASSIFIED = argv.includes('--unclassified')
const ALL_TIME = argv.includes('--all')   // default: today forward only
const planArg = argv.indexOf('--apply-plan')
const APPLY_PLAN = planArg >= 0 ? argv[planArg + 1] : null
const limitArg = argv.indexOf('--limit')
const LIMIT = limitArg >= 0 ? parseInt(argv[limitArg + 1], 10) : Infinity
const BATCH = 20          // events per model call
const MODEL = 'claude-opus-5-5'

// ------------------------------------------------------------------- config
// .env.local holds the anon key and the Anthropic key. The service key is
// deliberately NOT in there, so it has to be supplied for a write run.
function loadEnvLocal() {
  const p = path.join(ROOT, '.env.local')
  if (!fs.existsSync(p)) return
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}
loadEnvLocal()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const ANON = process.env.VITE_SUPABASE_ANON_KEY
const SERVICE = process.env.SUPABASE_SERVICE_KEY
const ANTHROPIC = process.env.ANTHROPIC_API_KEY

if (!SUPABASE_URL || !ANON) die('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing from .env.local')
if (!ANTHROPIC) die('ANTHROPIC_API_KEY missing from .env.local')
if ((APPLY || APPLY_PLAN) && !SERVICE) {
  die('--apply needs SUPABASE_SERVICE_KEY in the environment.\n' +
      '  It is intentionally absent from .env.local. Supply it for this one command:\n' +
      '    SUPABASE_SERVICE_KEY=... node scripts/backfill-artist-name.mjs --apply\n' +
      '  (as an env var, never as an argument -- argv shows up in `ps`)')
}

function die(msg) { console.error('\n' + msg + '\n'); process.exit(1) }

// Does title_kind exist yet? Migration 154 adds it. Until it is applied we
// still backfill artist_name, which is an existing column.
let HAS_TITLE_KIND = false

// --------------------------------------------------------------- data access
async function rest(pathAndQuery, init = {}, useService = false) {
  const key = useService ? SERVICE : ANON
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} :: ${(await res.text()).slice(0, 300)}`)
  return res.status === 204 ? null : res.json()
}

async function detectTitleKind() {
  try {
    await rest('events?select=title_kind&limit=1')
    return true
  } catch {
    return false
  }
}

async function fetchEvents() {
  const cols = `id,title,category,description,artist_name,starts_at${HAS_TITLE_KIND ? ',title_kind' : ''}`
  const out = []
  const PAGE = 500
  // Past events are never searched from the wall, so classifying them is spend
  // with no return. --all overrides if the back catalogue is ever wanted.
  const today = new Date().toISOString().slice(0, 10)
  const timeFilter = ALL_TIME ? '' : `&starts_at=gte.${today}`
  for (let offset = 0; offset < 10000; offset += PAGE) {
    const rows = await rest(`events?select=${cols}${timeFilter}&order=starts_at.asc&offset=${offset}&limit=${PAGE}`)
    out.push(...rows)
    if (rows.length < PAGE) break
  }
  return out
}

// ----------------------------------------------------------------- the model
const INSTRUCTIONS = `For each event decide what its TITLE actually names, using the description as evidence.

Return JSON only, no prose:
{"results":[{"i":0,"kind":"performer"|"occasion","artist_name":string|null,"confidence":"high"|"low"}]}

kind "performer" -- the title names who or what people are coming to see: a band, DJ,
  comedian or ensemble, or a specific production -- a film, play, musical, ballet or
  opera. artist_name is that act WITHOUT the tour name or support bill; for a
  production it is the production's title, cleaned the same way; for a concert
  programme it is the performing ensemble or soloist when one is named.
kind "occasion"  -- the title names a recurring night, party, market, quiz, festival,
  class, holiday show or series.

artist_name: the one named act for this date, taken from the description when the
  title does not carry it (a resident DJ, a featured musician). null when the lineup rotates or
  nobody is named -- an "occasion" very often has null here, and that is correct.

Two traps:
  - A tribute or celebration is an occasion and the artist honoured is NOT performing.
    "House of Bey: A Beyonce Celebration" -> occasion, artist_name null.
  - When a promoter precedes the act ("Spend The Night Presents: Ben UFO"), the
    artist is the act -- "Ben UFO" -- never the promoter.
  - An organizer or host who is not performing is NOT the act.

Use confidence "low" when the description does not settle it; low-confidence rows
are reported but never written.

EVENTS:
`

async function classify(batch) {
  let prompt = INSTRUCTIONS
  batch.forEach((e, i) => {
    prompt += `\n[${i}] title: ${e.title}\n    category: ${e.category}\n    description: ${(e.description || '').slice(0, 420)}\n`
  })
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': ANTHROPIC,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 2000, messages: [{ role: 'user', content: prompt }] }),
  })
  if (!res.ok) throw new Error(`anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const body = await res.json()
  const text = body.content.find(b => b.type === 'text')?.text ?? ''
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  return { results: JSON.parse(json).results, usage: body.usage }
}

// ------------------------------------------------------- apply a saved plan
async function applyPlan(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)
  console.log(`plan ${file}\nrows ${lines.length}\n`)
  let ok = 0, failed = 0
  for (const line of lines) {
    const { id, title, now } = JSON.parse(line)
    try {
      await rest(`events?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify(now), headers: { Prefer: 'return=minimal' } }, true)
      ok++
      if (ok % 100 === 0) process.stdout.write(`  … ${ok}/${lines.length}\n`)
    } catch (err) {
      failed++
      console.error(`  FAILED ${id} (${String(title).slice(0, 40)}): ${err.message}`)
    }
  }
  console.log(`\nwritten ${ok}   failed ${failed}`)
}

// -------------------------------------------------------------------- main
const run = async () => {
  if (APPLY_PLAN) return applyPlan(APPLY_PLAN)
  HAS_TITLE_KIND = await detectTitleKind()
  console.log(`title_kind column: ${HAS_TITLE_KIND ? 'present' : 'ABSENT (apply migration 154 to fill it too)'}`)

  const all = await fetchEvents()
  const todo = all
    .filter(e => (e.description || '').trim())
    .filter(e => UNCLASSIFIED ? !e.title_kind : (FORCE || !(e.artist_name || '').trim() || (HAS_TITLE_KIND && !e.title_kind)))
    .slice(0, LIMIT)

  console.log(`${ALL_TIME ? 'all time' : 'today forward'}: ${all.length}  |  needing an answer ${todo.length}  |  mode ${APPLY ? 'APPLY' : 'DRY RUN'}\n`)
  if (!todo.length) return console.log('Nothing to do.')

  // Logs go in a gitignored directory, not the repo root -- a backfill record
  // is working state, and it should never be mistaken for something to commit.
  const logDir = path.join(ROOT, '.backfill-logs')
  fs.mkdirSync(logDir, { recursive: true })
  const logPath = path.join(logDir, `artist-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '')}.jsonl`)
  const log = fs.createWriteStream(logPath, { flags: 'a' })

  let changed = 0, skippedLow = 0, failed = 0, noAnswer = 0, needsTitleKind = 0
  let tokensIn = 0, tokensOut = 0

  for (let i = 0; i < todo.length; i += BATCH) {
    const batch = todo.slice(i, i + BATCH)
    let results, usage
    try {
      ({ results, usage } = await classify(batch))
      tokensIn += usage.input_tokens; tokensOut += usage.output_tokens
    } catch (err) {
      failed += batch.length
      console.error(`  batch ${i}-${i + batch.length}: ${err.message}`)
      continue
    }

    for (const r of results) {
      const e = batch[r.i]
      if (!e) continue
      const artist = (r.artist_name || '').trim() || null
      const kind = r.kind === 'performer' || r.kind === 'occasion' ? r.kind : null

      if (r.confidence === 'low') {
        skippedLow++
        console.log(`  skip(low)  ${e.title.slice(0, 44)}`)
        continue
      }

      const patch = {}
      if (artist && (FORCE || !(e.artist_name || '').trim())) patch.artist_name = artist
      if (HAS_TITLE_KIND && kind && (FORCE || !e.title_kind)) patch.title_kind = kind
      if (!Object.keys(patch).length) {
        // Say so rather than passing over it in silence. Almost always this is
        // an occasion with a rotating lineup -- correctly nobody to name -- and
        // without title_kind there is then nothing to store, so the row keeps
        // falling back to the heuristics. That is exactly what migration 154
        // fixes, and the count below is how much it is worth.
        noAnswer++
        if (!HAS_TITLE_KIND && kind === 'occasion') needsTitleKind++
        console.log(`  none       ${(kind || '?').padEnd(9)} ${'(nobody named)'.padEnd(28)} <- ${e.title.slice(0, 40)}`)
        continue
      }

      // The log is written BEFORE the database, so a run that dies halfway
      // still leaves a complete record of what it had decided to do.
      log.write(JSON.stringify({ id: e.id, title: e.title, was: { artist_name: e.artist_name ?? null, title_kind: e.title_kind ?? null }, now: patch }) + '\n')
      console.log(`  ${APPLY ? 'write' : 'would'}  ${(kind || '?').padEnd(9)} ${String(artist ?? '-').slice(0, 28).padEnd(28)} <- ${e.title.slice(0, 40)}`)

      if (APPLY) {
        try {
          await rest(`events?id=eq.${e.id}`, { method: 'PATCH', body: JSON.stringify(patch), headers: { Prefer: 'return=minimal' } }, true)
        } catch (err) {
          failed++
          console.error(`    FAILED ${e.id}: ${err.message}`)
          continue
        }
      }
      changed++
    }
    process.stdout.write(`  … ${Math.min(i + BATCH, todo.length)}/${todo.length}\n`)
  }

  log.end()
  console.log(`\n${APPLY ? 'written' : 'would write'}: ${changed}   nothing to store: ${noAnswer}   skipped (low confidence): ${skippedLow}   failed: ${failed}`)
  if (needsTitleKind) console.log(`of those, ${needsTitleKind} are occasions that WOULD be recorded if migration 154 were applied`)
  console.log(`tokens: ${tokensIn} in / ${tokensOut} out`)
  console.log(`log: ${logPath}`)
  if (!APPLY) console.log('\nDRY RUN -- nothing was written. Re-run with --apply once the log above looks right.')
}

run().catch(err => die(err.stack || String(err)))
