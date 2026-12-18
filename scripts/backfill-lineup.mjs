#!/usr/bin/env node
//
// Backfill events.lineup (migration 159) from each upcoming show's title and
// info-page description. Text only -- no posters re-read.
//
// WHY
// The poster's Spotify/YouTube discs searched ONE act (artist_name, or a guess
// from the title). A shared bill has no one act: "Classy Brassy with Clodewerks
// | Waffle Taco | Couch Brass" searched "Classy Brassy", the show's own name.
// With a lineup the disc offers each act. The description almost always names
// the whole bill ("Three brass-forward ensembles -- Clodewerks, Waffle Taco,
// and Couch Brass -- ...").
//
// HOW IT WRITES
// Like backfill-artist-name.mjs it never writes to the database itself (the
// service key is deliberately not in .env.local). It writes a JSONL plan, and
// --sql <N> turns that plan into supabase/migrations/<N>_backfill_lineup.sql
// for `npx supabase db push`. Each update only fills rows whose lineup is still
// NULL, so anything the ingester recorded in the meantime wins.
//
// USAGE
//   node scripts/backfill-lineup.mjs --limit 40          # dry run, prints a sample
//   node scripts/backfill-lineup.mjs                     # whole upcoming catalogue -> plan
//   node scripts/backfill-lineup.mjs --sql 160 <plan>    # plan -> migration file

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)
const arg = n => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : null }
const LIMIT = arg('limit') ? parseInt(arg('limit'), 10) : Infinity
const MODEL = 'claude-opus-5-5'
const BATCH = 25
const PARALLEL = 4
// The categories whose posters carry a Spotify or YouTube disc for an act.
const CATS = ['Live Music', 'Jazz', 'Classical', 'Dance', 'Comedy', 'Drag']

for (const line of fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const URL_ = process.env.VITE_SUPABASE_URL
const ANON = process.env.VITE_SUPABASE_ANON_KEY
const KEY = process.env.ANTHROPIC_API_KEY
const die = m => { console.error(m); process.exit(1) }

// ------------------------------------------------------------ plan -> SQL
if (arg('sql')) {
  const num = arg('sql'); const planFile = argv[argv.indexOf('--sql') + 2]
  if (!planFile) die('usage: --sql <N> <plan.jsonl>')
  const q = v => `'${String(v).replace(/'/g, "''")}'`
  const rows = fs.readFileSync(planFile, 'utf8').trim().split('\n').map(l => JSON.parse(l))
  const out = [
    `-- Backfill events.lineup for ${rows.length} upcoming shows, from each show's`,
    `-- title + description (scripts/backfill-lineup.mjs; plan: ${path.basename(planFile)}).`,
    `-- Fills only rows still NULL, so a lineup the ingester recorded since wins.`,
    `-- '{}' = read, and nobody performing is named.`,
    '',
  ]
  for (const r of rows) {
    const arr = r.lineup.length ? `array[${r.lineup.map(q).join(', ')}]::text[]` : `'{}'::text[]`
    out.push(`update public.events set lineup = ${arr} where id = ${q(r.id)} and lineup is null; -- ${r.title.replace(/\s+/g, ' ').slice(0, 70)}`)
  }
  const file = path.join(ROOT, 'supabase/migrations', `${num}_backfill_lineup.sql`)
  fs.writeFileSync(file, out.join('\n') + '\n')
  console.log(`wrote ${path.relative(ROOT, file)} (${rows.length} updates, ${rows.filter(r => r.lineup.length > 1).length} multi-act)`)
  process.exit(0)
}

if (!URL_ || !ANON || !KEY) die('.env.local needs VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, ANTHROPIC_API_KEY')

// ------------------------------------------------------------------ read
async function fetchEvents() {
  const since = new Date(Date.now() - 6 * 3600e3).toISOString()
  const cats = `(${CATS.map(c => `"${c}"`).join(',')})`
  const out = []
  for (let off = 0; off < 20000; off += 1000) {
    const r = await fetch(`${URL_}/rest/v1/events?select=id,title,category,description,artist_name,venues(name)&lineup=is.null&category=in.${encodeURIComponent(cats)}&starts_at=gte.${since}&order=starts_at.asc,id.asc&offset=${off}&limit=1000`,
      { headers: { apikey: ANON, Authorization: `Bearer ${ANON}` } })
    if (!r.ok) die(`read failed: ${r.status} ${await r.text()}`)
    const b = await r.json(); out.push(...b); if (b.length < 1000) break
  }
  return out
}

// ----------------------------------------------------------------- model
const INSTRUCTIONS = `For each event, list every act PERFORMING at it, using the title and the description as evidence.

Return JSON only: {"results":[{"i":0,"lineup":["Act", "Act"]}]}

Rules:
- An act is a band, ensemble, DJ, comedian, drag performer, solo musician or orchestra performing THIS date.
- Billing order: headliner first, then support acts in the order given.
- Clean, searchable names: no tour names, no "w/", "presents", "featuring", no ALL-CAPS styling, no role words ("DJ Kyle Reese" stays as the DJ is known; "Ali Wong" not "comedian Ali Wong").
- Keep a name whole when it contains "&" or a comma: "Earth, Wind & Fire", "Hall & Oates".
- Never the show's own name. "Classy Brassy with Clodewerks | Waffle Taco | Couch Brass" -> ["Clodewerks", "Waffle Taco", "Couch Brass"].
- Never the venue, a promoter, a host who is not performing, or the honoree of a tribute ("House of Bey: A Beyonce Celebration" -> []). A tribute BAND that is named is an act.
- A single-act show is a one-item list: "The Wood Brothers" -> ["The Wood Brothers"].
- An occasion with no performer named (trivia, a market, a rotating DJ night, an open mic) -> [].
- Only names the text actually gives. Never guess or add an act that is not written there.`

async function classify(batch) {
  const items = batch.map((e, i) => `${i}. title: ${e.title}\n   category: ${e.category}\n   venue: ${e.venues?.name ?? ''}\n   description: ${(e.description ?? '').replace(/\s+/g, ' ').slice(0, 900)}`).join('\n')
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 4000, system: INSTRUCTIONS, messages: [{ role: 'user', content: items }] }),
    })
    if (r.status === 429 || r.status >= 500) { await new Promise(res => setTimeout(res, 4000 * (attempt + 1))); continue }
    if (!r.ok) throw new Error(`anthropic ${r.status}: ${(await r.text()).slice(0, 200)}`)
    const j = await r.json()
    const text = j.content.map(c => c.text || '').join('')
    const parsed = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))
    return parsed.results
  }
  throw new Error('anthropic: gave up after retries')
}

const clean = a => [...new Set((Array.isArray(a) ? a : []).filter(x => typeof x === 'string').map(x => x.trim().slice(0, 80)).filter(Boolean))].slice(0, 20)

// ------------------------------------------------------------------ run
const events = (await fetchEvents()).slice(0, LIMIT)
console.log(`${events.length} upcoming ${CATS.join('/')} shows with no lineup yet`)
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
fs.mkdirSync(path.join(ROOT, '.backfill-logs'), { recursive: true })
const planFile = path.join(ROOT, '.backfill-logs', `lineup-${stamp}.jsonl`)
const batches = []; for (let i = 0; i < events.length; i += BATCH) batches.push(events.slice(i, i + BATCH))
let done = 0, multi = 0, failed = 0
async function worker() {
  while (batches.length) {
    const b = batches.shift()
    try {
      const res = await classify(b)
      for (const r of res) {
        const e = b[r.i]; if (!e) continue
        const lineup = clean(r.lineup)
        if (lineup.length > 1) multi++
        fs.appendFileSync(planFile, JSON.stringify({ id: e.id, title: e.title, lineup }) + '\n')
      }
    } catch (err) { failed += b.length; console.error('batch failed:', err.message) }
    done += b.length; process.stdout.write(`\r${done}/${events.length}  multi-act ${multi}  failed ${failed}`)
  }
}
await Promise.all(Array.from({ length: PARALLEL }, worker))
console.log(`\nplan: ${path.relative(ROOT, planFile)}`)
