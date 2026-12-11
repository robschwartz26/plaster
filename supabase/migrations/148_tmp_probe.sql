create or replace function _probe_threshold(q text, thr real)
returns table (id uuid, title text, score real)
language sql stable as $$
  select e.id, e.title, word_similarity(btrim(q), e.title) as score
  from events e
  where e.starts_at >= now() - interval '6 hours'
    and word_similarity(btrim(q), e.title) > thr
  order by score desc limit 8
$$;
grant execute on function _probe_threshold(text, real) to anon, authenticated;
