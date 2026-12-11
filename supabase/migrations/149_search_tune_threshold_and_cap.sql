-- Tune the search from 147 against measurements rather than guesses, and
-- remove the probe function 148 added to take them.
--
-- 148 shipped a temporary _probe_threshold() to production so the fuzzy cutoff
-- could be chosen from real data instead of intuition. It has served its
-- purpose and should not outlive it.
drop function if exists _probe_threshold(text, real);

-- Measured word_similarity against the live catalog:
--
--     "karoke"  -> KARAOKE                      0.50
--     "ballett" -> ...Nutcracker Ballet         0.75
--     "jazz"    -> ...Soul of Jazz              1.00
--     "xyzzyqq" -> nothing at any threshold     0.00
--
-- 147 used 0.6, which rejected "karoke" -- a single dropped letter in a word
-- people mistype constantly. The gap between a real typo (0.50) and noise
-- (0.00) is wide, so 0.4 sits comfortably between them with margin on both
-- sides. Nothing matched "xyzzyqq" even at 0.3, so the floor is not where the
-- risk lives.
--
-- Worth restating why a loose threshold is safe here: fuzzy runs ONLY when the
-- exact pass found nothing. The person is already looking at an empty wall, so
-- near-misses can only improve on that.
--
-- max_hits drops 400 -> 200. A 400-result search is not something a person
-- reads; it is only a way for a two-letter query to hand the wall 400 cards to
-- mount, which is the drain this whole change set exists to remove. 200 still
-- covers every real search measured ("karaoke", the widest, returns 77).
create or replace function search_events(q text, max_hits int default 200)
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
      and length(n.raw) >= 3
      and not exists (select 1 from exact)
      and e.starts_at >= now() - interval '6 hours'
      and (
           word_similarity(n.raw, e.title)                      > 0.4
        or word_similarity(n.raw, coalesce(e.artist_name, ''))  > 0.4
        or word_similarity(n.raw, coalesce(v.name, ''))         > 0.4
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
