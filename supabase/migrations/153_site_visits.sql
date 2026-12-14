-- Web traffic, counted in-house.
--
-- Rob asked how often plasterthewall.com gets visited. Nothing recorded it:
-- no @vercel/analytics in the bundle, no home-rolled tracking, and Vercel's
-- own Web Analytics returns 404 (never enabled) for the project. So the
-- honest answer was "nobody knows", and visits cannot be backfilled.
--
-- This keeps the count here rather than at a third party. Partly so the admin
-- page can read it with the same client as everything else and no API token
-- to hold, and partly because an app whose brief says it does not harvest
-- attention should not ship its visitors' browsing to someone else to learn
-- how many there were.
--
-- WHAT IS DELIBERATELY NOT STORED: no IP address, no raw user-agent, no
-- cookie, no account id, nothing that identifies a person or follows them
-- between sessions. session_id is a random value held in sessionStorage and
-- gone when the tab closes, so it answers "one person clicking five pages or
-- five people clicking one" and nothing else. referrer keeps the HOSTNAME
-- only -- that google.com sent someone, never which search they typed.
create table if not exists site_visits (
  id            bigint generated always as identity primary key,
  session_id    text        not null,
  path          text        not null,
  referrer_host text,
  device        text,                 -- 'phone' | 'tablet' | 'desktop'
  platform      text        not null, -- 'web' | 'ios' | 'android'
  created_at    timestamptz not null default now()
);

-- Every admin query is "visits over a window", optionally sliced. A plain
-- created_at index serves all of them.
create index if not exists site_visits_created_at_idx on site_visits (created_at desc);
create index if not exists site_visits_session_idx    on site_visits (session_id);

alter table site_visits enable row level security;

-- Anyone may record a visit -- that is the whole point, and visitors are not
-- signed in. Nobody may read them back except an admin.
drop policy if exists site_visits_insert_any on site_visits;
create policy site_visits_insert_any on site_visits
  for insert to anon, authenticated with check (true);

drop policy if exists site_visits_admin_read on site_visits;
create policy site_visits_admin_read on site_visits
  for select to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.is_admin));

-- Daily rollup for the admin page: one row per day, so the chart does not
-- drag every raw visit across the wire. SECURITY INVOKER, so the RLS policy
-- above still decides who may see it.
create or replace function site_traffic_daily(days int default 30)
returns table (day date, visits bigint, sessions bigint)
language sql stable security invoker as $$
  select date_trunc('day', created_at)::date as day,
         count(*)                            as visits,
         count(distinct session_id)          as sessions
  from site_visits
  where created_at >= now() - make_interval(days => days)
  group by 1
  order by 1
$$;

-- Where people arrive from, and what they land on.
create or replace function site_traffic_breakdown(days int default 30)
returns table (kind text, label text, visits bigint)
language sql stable security invoker as $$
  (select 'referrer', coalesce(referrer_host, 'direct'), count(*)
     from site_visits where created_at >= now() - make_interval(days => days)
     group by 2 order by 3 desc limit 8)
  union all
  (select 'path', path, count(*)
     from site_visits where created_at >= now() - make_interval(days => days)
     group by 2 order by 3 desc limit 8)
  union all
  (select 'device', coalesce(device, 'unknown'), count(*)
     from site_visits where created_at >= now() - make_interval(days => days)
     group by 2 order by 3 desc limit 8)
$$;
