-- Match at word starts, not anywhere inside a word.
--
-- 150 matched plain substrings, so short queries pulled in nonsense. "sing"
-- returned 147 events including Christmas Ships Parade, Sleigh Rides on the
-- Explorer and PrintFest 2026 -- because "sing" sits inside "crossing",
-- "using" and "rising" in their descriptions. The wall looked like it had no
-- idea what the person asked for.
--
-- \m is Postgres's "beginning of a word" anchor, so the query must start a
-- word. "sing" then finds Sing-Along and Singer but not Rising; "jazz" still
-- finds Jazz Trio and jazzercise, which is correct -- someone typing a word
-- means that word or words built on it, never words that merely contain it.
--
-- Trailing text stays unanchored on purpose: "ballet" should match "ballets"
-- and "karaoke" should match "karaoke's", so only the START of the match is
-- pinned to a word boundary.
--
-- Still index-backed: gin_trgm_ops supports regex (~, ~*) as well as ILIKE, so
-- this does not turn into a sequential scan.
create or replace function search_events(q text, max_hits int default 200)
returns table (id uuid, fuzzy boolean)
language sql
stable
as $$
  with needle as (
    select btrim(q) as raw,
           -- Regex metacharacters must be escaped or a query like "100%" or
           -- "rock (live)" would be read as a pattern rather than as text.
           '\m' || regexp_replace(btrim(q), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') as rx
  ),
  exact as (
    select e.id, false as fuzzy, e.starts_at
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
