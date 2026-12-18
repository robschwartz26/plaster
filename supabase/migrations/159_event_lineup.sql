-- Every act on a show's bill, in billing order (headliner first).
--
-- artist_name holds ONE act: the right answer for a headliner show, the wrong
-- one for a shared bill. "Classy Brassy with Clodewerks | Waffle Taco | Couch
-- Brass" has no single act, so its Spotify disc searched the show's own name.
-- lineup lets the poster's media discs offer each act on the bill.
--
-- Clean, searchable act names only: no show title, promoter, host who is not
-- performing, or tribute honoree. NULL = not yet classified; '{}' = classified,
-- nobody named (a market, a quiz, a rotating night).
alter table public.events
  add column if not exists lineup text[];

-- The Chrome clipper parks captures from unknown venues in ingest_orphans until
-- relink, so the orphan row carries the lineup until it becomes an event (same
-- reason as title_kind in 156).
alter table public.ingest_orphans
  add column if not exists lineup text[];
