-- Carry title_kind through ingest_orphans.
--
-- The Chrome clipper now reads title_kind ('performer' | 'occasion') off each
-- capture. When the venue is unknown the capture is parked in ingest_orphans
-- and becomes an event only at relink, so the orphan row has to hold the
-- answer until then -- otherwise every capture from a new venue would lose it.
alter table public.ingest_orphans
  add column if not exists title_kind text
  check (title_kind is null or title_kind in ('performer', 'occasion'));
