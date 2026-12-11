-- Make the typo fallback precise. 149's version was measurably too loose:
--
--   "karoke"   -> all 8 genuine karaoke nights          good
--   "ballett"  -> Nutcracker Ballet, but also Crystal   noise
--                 BALLroom, Winter BALL, Yule BALL
--   "low bar"  -> Shanghai Tunnel BAR, Bunk BAR ...     pure noise, 60 of them
--
-- Two separate mistakes, both mine:
--
-- 1. The results were ordered by starts_at. For an exact search that is right
--    -- the wall is chronological. For a fuzzy search it throws the similarity
--    ranking away and keeps 60 arbitrary rows, so the best match is buried
--    among near-misses that only share a syllable.
--
--    Fix: fuzzy SELECTS the top 15 by score. Which rows come back is decided by
--    similarity; the client still displays them in date order, as it does
--    everything else.
--
-- 2. Fuzzy ran on multi-word queries. "low bar" is two words, and
--    word_similarity happily matches the strongest word on its own -- so every
--    bar in Portland scored well on "bar". A typo is overwhelmingly a
--    single-word event, and the noise from multi-word fuzzy is far worse than
--    an honest empty result. ("low bar" returning nothing is correct, as it
--    happens: all four Low Bar Chorale shows are in the past.)
--
--    Fix: fuzzy only when the query is one word.
--
-- The threshold stays 0.4, which measurement supports: "karoke" -> KARAOKE
-- scores 0.50, and nonsense scores 0.00 even at 0.3. Ranking, not the floor,
-- was the problem.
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
      and n.raw !~ '\s'                 -- one word only; see note 2 above
      and not exists (select 1 from exact)
      and e.starts_at >= now() - interval '6 hours'
      and (
           word_similarity(n.raw, e.title)                      > 0.4
        or word_similarity(n.raw, coalesce(e.artist_name, ''))  > 0.4
        or word_similarity(n.raw, coalesce(v.name, ''))         > 0.4
      )
    order by score desc
    limit 15                            -- a guess should be short
  )
  select id, fuzzy from (
    select id, fuzzy, starts_at from exact
    union all
    select id, fuzzy, starts_at from fuzzy
  ) hits
  order by starts_at;
$$;

grant execute on function search_events(text, int) to anon, authenticated;
