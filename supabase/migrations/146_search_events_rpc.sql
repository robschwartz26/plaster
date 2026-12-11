-- Search where the data is.
--
-- Until now the wall searched in memory, which forced it to first drain every
-- page into the device (~1,815 events) so that matching was complete. That
-- drain is what made the wall mount 6,932 DOM nodes and stutter for 265ms on
-- clear -- and it still searched badly, because the client only ever holds
-- title, venue and category. `description` is deliberately NOT fetched (see
-- EVENT_SELECT) since it is long text and the 1-col panel lazy-loads it.
--
-- But the genre lives in the description. Titles are artist names. Measured
-- against production:
--
--     query      title only    including description
--     ballet         14              20
--     jazz            9              44
--     drag           10              40
--     karaoke        41              77
--
-- So "jazz" showed 9 of 44 shows. Not a ranking problem -- the other 35 were
-- never on the device to match against.
--
-- Postgres already holds all of it and can index it. One query replaces six
-- page fetches, searches fields the client never sees, and returns only hits.
create extension if not exists pg_trgm;

-- GIN trigram indexes: these are what make ILIKE '%foo%' fast. Without them
-- each search is a sequential scan over every row's long text.
create index if not exists events_title_trgm_idx       on events using gin (title gin_trgm_ops);
create index if not exists events_description_trgm_idx on events using gin (description gin_trgm_ops);
create index if not exists events_artist_trgm_idx      on events using gin (artist_name gin_trgm_ops);
create index if not exists venues_name_trgm_idx        on venues using gin (name gin_trgm_ops);

-- Returns ids only, chronologically.
--
-- Ids rather than rows on purpose: the client then re-selects them with its own
-- EVENT_SELECT, so there is exactly one definition of a wall event's shape and
-- this function can never drift from it. Two small indexed queries still beat
-- six 300-row pages.
--
-- Chronological rather than relevance-ranked because the wall is chronological
-- everywhere else. A search that reordered by some hidden score would read as
-- the wall rearranging itself.
--
-- Not SECURITY DEFINER: RLS applies as it would to any other read.
create or replace function search_events(q text, max_hits int default 400)
returns table (id uuid)
language sql
stable
as $$
  -- % and _ are wildcards in LIKE, so a user typing them would otherwise
  -- search for something other than what they typed.
  with needle as (
    select '%' || replace(replace(replace(btrim(q), '\', '\\'), '%', '\%'), '_', '\_') || '%' as p
  )
  select e.id
  from events e
  left join venues v on v.id = e.venue_id, needle n
  where btrim(q) <> ''
    -- Same 6-hour grace the wall itself uses: a show that started an hour ago
    -- is still tonight's show. Nothing older can ever surface.
    and e.starts_at >= now() - interval '6 hours'
    and (
         e.title       ilike n.p escape '\'
      or e.artist_name ilike n.p escape '\'
      or e.description ilike n.p escape '\'
      or e.category    ilike n.p escape '\'
      or v.name        ilike n.p escape '\'
    )
  order by e.starts_at
  limit max_hits
$$;

grant execute on function search_events(text, int) to anon, authenticated;
