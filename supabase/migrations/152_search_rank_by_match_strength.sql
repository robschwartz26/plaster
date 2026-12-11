-- Not all matches are equally good, and the cap made that matter.
--
-- Until now every hit was equal and the cap kept whichever 200 came soonest.
-- For a narrow search that is fine -- "ballet" has 20 hits, so all 20 show
-- whatever the order. For a broad one it quietly threw away the best results:
--
--     query      true matches     shown
--     music          685           200
--     live           662           200
--     show           612           200
--     comedy         293           200
--
-- A show titled "Live Music Night" two months out lost its place to a show
-- next week whose blurb happens to say "music" once. The catalog runs to Dec
-- 2027, so "soonest 200" is a narrow slice of it.
--
-- So rank by WHERE the match landed. A title match is strong evidence that a
-- show is about the thing; a mention buried in a description is weak. Venue
-- and artist sit between.
--
-- Ranking decides only WHICH rows survive the cap. The rows that survive are
-- still returned in date order, because the wall is chronological everywhere
-- and a search that silently reordered by a hidden score would read as the
-- wall rearranging itself. Below the cap this changes nothing at all -- the
-- ranking is invisible until it is needed, which is the point.
--
-- The cap also rises 200 -> 300. The render window added in 3d775ac means the
-- grid mounts in pages rather than all at once, so a larger result set no
-- longer costs what it used to; 300 is still under the wall's own 610-image
-- baseline.
create or replace function search_events(q text, max_hits int default 300)
returns table (id uuid, fuzzy boolean)
language sql
stable
as $$
  with needle as (
    select btrim(q) as raw,
           '\m' || regexp_replace(btrim(q), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') as rx
  ),
  exact as (
    select e.id, false as fuzzy, e.starts_at,
           case
             when e.title       ~* n.rx then 1   -- the show is called this
             when e.artist_name ~* n.rx then 2   -- the act is called this
             when v.name        ~* n.rx then 3   -- the room is called this
             when e.category    ~* n.rx then 4   -- it is filed under this
             else                            5   -- the blurb mentions it
           end as rank
    from events e
    left join venues v on v.id = e.venue_id, needle n
    where n.raw <> ''
      and e.starts_at >= now() - interval '6 hours'
      and (
           e.title       ~* n.rx
        or e.artist_name ~* n.rx
        or e.description ~* n.rx
        or e.category    ~* n.rx
        or v.name        ~* n.rx
      )
    -- Strongest matches first, and among equals the soonest -- so a capped
    -- search keeps the best, and prefers the near over the far to break ties.
    order by rank, e.starts_at
    limit max_hits
  ),
  fuzzy as (
    select e.id, true as fuzzy, e.starts_at,
           greatest(
             word_similarity(n.raw, e.title),
             word_similarity(n.raw, coalesce(e.artist_name, '')),
             word_similarity(n.raw, coalesce(v.name, ''))
           ) as score
    from events e
    left join venues v on v.id = e.venue_id, needle n
    where n.raw <> ''
      and length(n.raw) >= 3
      and n.raw !~ '\s'
      and not exists (select 1 from exact)
      and e.starts_at >= now() - interval '6 hours'
      and (
           word_similarity(n.raw, e.title)                      > 0.4
        or word_similarity(n.raw, coalesce(e.artist_name, ''))  > 0.4
        or word_similarity(n.raw, coalesce(v.name, ''))         > 0.4
      )
    order by score desc
    limit 15
  )
  select id, fuzzy from (
    select id, fuzzy, starts_at from exact
    union all
    select id, fuzzy, starts_at from fuzzy
  ) hits
  order by starts_at;
$$;

grant execute on function search_events(text, int) to anon, authenticated;
