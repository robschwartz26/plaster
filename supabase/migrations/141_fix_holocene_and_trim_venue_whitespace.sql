-- Follow-up to 140. A user reported Mississippi Studios in the wrong place; it
-- was 430m out. That prompted re-geocoding every venue holding both a coordinate
-- and a street-numbered address -- 184 verified against Mapbox, each confirmed
-- by the house number coming back unchanged -- and measuring the distance from
-- the stored pin.
--
-- Migration 136's audit used a 0.4-mile threshold, built to catch the fifteen
-- venues stacked on the Portland city centroid. Those were miles out. It was
-- never tight enough to catch a merely-wrong pin, which is how both Mississippi
-- Studios (430m) and Holocene (214m) survived it.
--
-- Every statement here targets a single id. An earlier draft trimmed whitespace
-- with one table-wide UPDATE guarded by a WHERE; it reads as a mass update
-- unless you parse the guard, and it was refused. Two rows need it, so two rows
-- are named.

-- ── Holocene ────────────────────────────────────────────────────────────────
-- 214m out, roughly two blocks. Address confirmed by Rob as 1001 SE Morrison St,
-- Portland, OR 97214, matching what Mapbox returned for house number 1001:
-- 45.517372,-122.655461, at SE 10th & Morrison.
--
-- It was stored as '1001 SE Morrison St\n' -- trailing newline, no city or state
-- -- with neighborhood 'Southeast\n'. The newline reaches the UI: venue labels
-- render as "Holocene\n)" in list views. It also breaks address matching in the
-- ingester, which is a plausible route to the bad coordinate in the first place.
update venues
   set location_lat = 45.517372,
       location_lng = -122.655461,
       address      = '1001 SE Morrison St, Portland, OR 97214',
       neighborhood = 'Southeast'
 where id = '4afea641-c25e-4693-9aca-6f03e8e22b0f';

-- ── Hatfield Hall ───────────────────────────────────────────────────────────
-- Name stored as 'Hatfield Hall ' with a trailing space. Only cosmetic, but it
-- defeats exact-name matching, which is how the ADX duplicate in 139 happened.
update venues
   set name = 'Hatfield Hall'
 where id = '99c24f52-3c8c-4a90-b6e1-4b0130d9c2e2';

-- NOT changed here, deliberately. Both exceed 150m but neither is wrong in the
-- way Holocene was, and the right point is a judgment call rather than a fact:
--
--   Oregon Zoo (a54f0e37…)                 336m -- pin sits inside the grounds
--                                          rather than at 4001 SW Canyon Rd,
--                                          where visitors actually arrive.
--   Montavilla Farmer's Market (4021625a…) 223m -- a street market spans blocks,
--                                          so any point within it is defensible.
--
-- Address points, if either is ever wanted:
--   Oregon Zoo   45.510389,-122.715649
--   Montavilla   45.518951,-122.584323
