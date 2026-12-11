-- Typo tolerance, but only when it cannot do harm.
--
-- 146 matches substrings, so "ballett" finds nothing at all -- the wall looks
-- empty and the person assumes Portland has no ballet. A fuzzy match fixes
-- that, but running fuzzy ALWAYS would pollute good queries: "jazz" would
-- start dragging in "jam", and a search that quietly returns things you did
-- not ask for is worse than one that returns nothing.
--
-- So fuzzy runs only as a fallback, when the exact pass found nothing. A
-- successful search is never touched by it.
--
-- word_similarity, not similarity: similarity() compares whole strings, so a
-- short query against a long title always scores near zero ("ballett" vs
-- "Oregon Ballet Theatre presents The Nutcracker" ~ 0.1). word_similarity
-- scores the query against the best-matching run of words inside the title,
-- which is what a person means when they mistype one word.
--
-- Title, artist and venue only -- never description. Fuzzy over a paragraph of
-- prose matches almost anything.
-- The return type gains a column, and Postgres will not replace a function's
-- signature in place, so the old one goes first.
drop function if exists search_events(text, int);

create function search_events(q text, max_hits int default 400)
returns table (id uuid, fuzzy boolean)
language sql
stable
as $$
  with needle as (
    select btrim(q) as raw,
           '%' || replace(replace(replace(btrim(q), '\', '\\'), '%', '\%'), '_', '\_') || '%' as p
  ),
  exact as (
    select e.id, false as fuzzy, e.starts_at
    from events e
    left join venues v on v.id = e.venue_id, needle n
    where n.raw <> ''
      and e.starts_at >= now() - interval '6 hours'
      and (
           e.title       ilike n.p escape '\'
        or e.artist_name ilike n.p escape '\'
        or e.description ilike n.p escape '\'
        or e.category    ilike n.p escape '\'
        or v.name        ilike n.p escape '\'
      )
    limit max_hits
  ),
  fuzzy as (
    select e.id, true as fuzzy, e.starts_at
    from events e
    left join venues v on v.id = e.venue_id, needle n
    where n.raw <> ''
      and length(n.raw) >= 3            -- below that, everything looks similar
      and not exists (select 1 from exact)
      and e.starts_at >= now() - interval '6 hours'
      and (
           word_similarity(n.raw, e.title)             > 0.6
        or word_similarity(n.raw, coalesce(e.artist_name, '')) > 0.6
        or word_similarity(n.raw, coalesce(v.name, ''))        > 0.6
      )
    limit 60
  )
  select id, fuzzy from (
    select * from exact
    union all
    select * from fuzzy
  ) hits
  order by starts_at;
$$;

grant execute on function search_events(text, int) to anon, authenticated;
