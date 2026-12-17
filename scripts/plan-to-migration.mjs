#!/usr/bin/env node
//
// Turn a backfill plan (JSONL from backfill-artist-name.mjs) into a numbered
// migration.
//
// WHY A MIGRATION RATHER THAN A SCRIPT THAT WRITES
// Writing to events needs admin rights, and the service key is deliberately
// absent from .env.local. The Supabase CLI is already authenticated for this
// project, and CLAUDE.md already says database changes go through numbered
// files plus `db push` -- so the sanctioned path needs no key to be handed
// around at all. It also leaves the backfill in version control, which a
// one-off PATCH loop would not: what was set, on which row, and what it was
// before, all reviewable before it runs and readable afterwards.
//
// USAGE
//   node scripts/plan-to-migration.mjs .backfill-logs/artist-<stamp>.jsonl 155
//   npx supabase db push --linked        # review the file first

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const [planFile, numArg] = process.argv.slice(2)
if (!planFile || !numArg) {
  console.error('usage: node scripts/plan-to-migration.mjs <plan.jsonl> <migration-number>')
  process.exit(1)
}

const q = v => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`)

const rows = fs.readFileSync(planFile, 'utf8').split('\n').filter(Boolean).map(JSON.parse)
const useful = rows.filter(r => r.now && (r.now.artist_name || r.now.title_kind))

// Only overwrite a column this plan actually decided, and only where the row
// has not since been given an answer by someone else -- coalesce keeps an
// existing value rather than clobbering it.
const values = useful.map(r =>
  `  (${q(r.id)}::uuid, ${q(r.now.artist_name ?? null)}, ${q(r.now.title_kind ?? null)})`
).join(',\n')

const withArtist = useful.filter(r => r.now.artist_name).length
const withKind = useful.filter(r => r.now.title_kind).length
const performers = useful.filter(r => r.now.title_kind === 'performer').length
const occasions = useful.filter(r => r.now.title_kind === 'occasion').length

const sql = `-- Backfill artist_name and title_kind for upcoming events.
--
-- Generated from ${path.basename(planFile)} by scripts/plan-to-migration.mjs.
-- Every value here was read off the event's own title and description, which
-- the ingester had already written -- no new information, just information
-- that was sitting in prose and is now in a column the search can use.
--
-- The poster-face discs were guessing this from the title with regexes, and
-- the guesses were wrong in ways that mattered: "Church of Hive" searched
-- Spotify for a night rather than for Hunter, the DJ actually playing, and
-- "House of Bey: A Beyonce Celebration" offered Beyonce, who is not there.
--
-- Rows: ${useful.length}  (artist_name on ${withArtist}, title_kind on ${withKind}
--        -- ${performers} performer, ${occasions} occasion)
-- Scope: events from the day of generation forward. Past events are never
--        searched from the wall, so they were deliberately left alone.
--
-- coalesce means an existing value always wins: this fills blanks and never
-- overwrites an answer that is already there, so it is safe to re-run.
-- An EMPTY artist_name counts as blank: an earlier title-only backfill wrote ''
-- to mean "looked, found no act", and a plain coalesce would have let that
-- stale non-answer veto a better reading of the description.

update events e set
  artist_name = coalesce(nullif(e.artist_name, ''), v.artist_name),
  title_kind  = coalesce(e.title_kind,  v.title_kind)
from (values
${values}
) as v(id, artist_name, title_kind)
where e.id = v.id;
`

const out = path.join(ROOT, 'supabase', 'migrations', `${numArg}_backfill_artist_name.sql`)
fs.writeFileSync(out, sql)
console.log(`${useful.length} rows -> ${path.relative(ROOT, out)}`)
console.log(`  artist_name on ${withArtist}, title_kind on ${withKind} (${performers} performer / ${occasions} occasion)`)
console.log(`  skipped ${rows.length - useful.length} plan rows with nothing to set`)
