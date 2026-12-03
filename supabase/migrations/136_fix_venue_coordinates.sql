-- Venue coordinates: unstack the city centroid, correct the hand-typed points.
--
-- geocodeAddress() took features[0] from Mapbox with no check on precision.
-- When a street address did not resolve, Mapbox answered with the PLACE
-- feature for the city, and that answer was written to the venue. Fifteen
-- venues ended up on one pixel -- 45.515197,-122.678367, Mapbox's centroid for
-- "Portland, Oregon" -- which is why scrolling the map sheet looked frozen:
-- the camera was easing to the same point for row after row, and the label it
-- drew over that stack happened to read Academy Theater.
--
-- A second, quieter failure put Wonder Ballroom on 45.510423,-122.676479.
-- That is the junk address Mapbox returns for a NAME-only query (this token
-- has no POI access), and it scores relevance 0.99, so no confidence
-- threshold would have caught it.
--
-- The rest are hand-entered approximations that drifted 1-10 miles.
--
-- Every coordinate below was re-geocoded from the venue's own stored address
-- and accepted only on an exact house-number match (Mapbox `address` field ==
-- the number in the address). The guard that now enforces that rule at write
-- time lives in src/components/admin/adminShared.ts and in the scrape-sources
-- edge function.

-- ── Were stacked on the "Portland, Oregon" centroid ──────────────────────────
update venues set location_lat = 45.512468, location_lng = -122.678156 where id = '7bc8e28c-7bd7-419c-819b-42aeaf56f77f'; -- Keller Auditorium, 222 SW Clay St
update venues set location_lat = 45.516967, location_lng = -122.681332 where id = 'a556bd66-1430-4e81-9533-85ea74f570e2'; -- Arlene Schnitzer Concert Hall, 1037 SW Broadway
update venues set location_lat = 45.500803, location_lng = -122.654459 where id = 'c139c247-4ff3-4fbc-bc2d-634a10d39d22'; -- Aladdin Theater, 3017 SE Milwaukie Ave
update venues set location_lat = 45.548622, location_lng = -122.675305 where id = 'a701a594-6b69-4993-a7ae-f8db5e8699fb'; -- Atlantis Lounge at Mississippi Pizza Pub, 3552 N Mississippi Ave
update venues set location_lat = 45.523278, location_lng = -122.676222 where id = 'ef1a94bb-33f1-4779-9235-eb29c43b715e'; -- Roseland Theater, 8 NW 6th Ave
update venues set location_lat = 45.516569, location_lng = -122.681516 where id = '761d4e6c-61a9-4a6d-b95c-8fe1a20d8320'; -- Newmark Theatre, 1111 SW Broadway
update venues set location_lat = 45.558877, location_lng = -122.634645 where id = 'd6bfd627-3be0-4444-808c-3d3f115f540c'; -- Alberta Rose Theatre, 3000 NE Alberta St
update venues set location_lat = 45.504671, location_lng = -122.627760 where id = '0a6dac31-e35e-4c97-a638-24c2080e7829'; -- Tomorrow Theater, 3530 SE Division St
update venues set location_lat = 45.524171, location_lng = -122.681751 where id = 'fde0bd67-92e9-45c0-9d7b-955e43589a55'; -- Portland Center Stage, 128 NW 11th Ave
update venues set location_lat = 45.522791, location_lng = -122.683382 where id = 'da1e8252-91e7-42a9-8992-47a12590c816'; -- McMenamins Al's Den, 303 SW 12th Ave
update venues set location_lat = 45.503235, location_lng = -122.639875 where id = '22cbdec8-62c5-488a-97e5-5603631aa970'; -- Clinton Street Theater, 2522 SE Clinton St
update venues set location_lat = 45.519038, location_lng = -122.582797 where id = '22da6c84-26f2-4525-a47b-533229e25d50'; -- Academy Theater, 7818 SE Stark St
update venues set location_lat = 45.518101, location_lng = -122.659527 where id = '6b54e53b-d870-4a49-a1a6-cf813d766260'; -- The Get Down, 680 SE 6th Ave

-- Same stack, but no street address to re-geocode -- their address column is
-- the bare string "Portland, OR". With an address-precision filter in place
-- that query resolves to Portland AVENUE in Riverside, California, so there is
-- no honest coordinate to write. Neither has events; a venue with no point is
-- dropped from the map, which is the correct outcome for a placeholder and for
-- a venue whose address nobody has filled in yet.
update venues set location_lat = null, location_lng = null where id = 'db020859-fb70-4205-83b1-6f6830e03149'; -- Various Locations
update venues set location_lat = null, location_lng = null where id = 'f565e6ea-859a-4f5b-8a07-5f6d290312ed'; -- The Victorian Belle Mansion

-- ── Hand-typed points that drifted off their own address ─────────────────────
update venues set location_lat = 45.516569, location_lng = -122.681516 where id = '9f2d5d0e-086b-47e2-a1b8-94cc29273ccc'; -- Winningstad Theatre, 1111 SW Broadway (shares the Hatfield Hall building with the Newmark -- the identical point is correct)
update venues set location_lat = 45.503426, location_lng = -122.639662 where id = 'a87b418f-89b0-447b-8847-218e1acee8c1'; -- Clinton Street Fair, SE 26th & Clinton
update venues set location_lat = 45.511841, location_lng = -122.623019 where id = 'fa0e2507-1cea-403c-9204-958aba421a3b'; -- Hawthorne Theatre, 1507 SE 39th Ave (= SE Cesar E Chavez Blvd)
update venues set location_lat = 45.561028, location_lng = -122.661790 where id = 'b67579dd-fb72-47ca-9cb6-96405eb46def'; -- Curious Comedy Theater, 5225 NE MLK Jr Blvd
update venues set location_lat = 45.562130, location_lng = -122.673755 where id = '991e5c01-555a-402d-9a0d-9ef552a9a388'; -- Polaris Hall, 635 N Killingsworth Ct
update venues set location_lat = 45.540828, location_lng = -122.663485 where id = 'ad076028-2bb9-4137-8c9c-aef387d7d2dd'; -- Wonder Ballroom, 128 NE Russell St
update venues set location_lat = 45.551819, location_lng = -122.675117 where id = '5ae72fe9-0ae0-4b20-bbff-ac98683d0415'; -- The 1905, 830 N Shaver St
update venues set location_lat = 45.524736, location_lng = -122.673196 where id = 'aae11b9a-8e8b-4198-8daf-374a9ee369d1'; -- Darcelle XV Showplace, 208 NW 3rd Ave
update venues set location_lat = 45.519074, location_lng = -122.652289 where id = '6555396b-dfd2-45b4-b9aa-c6d234e7967c'; -- Revolution Hall, 1300 SE Stark St
update venues set location_lat = 45.540871, location_lng = -122.675464 where id = '2a360d2d-12db-4efa-b3dd-e33a646da7fd'; -- McMenamins White Eagle Saloon, 836 N Russell St
update venues set location_lat = 45.545762, location_lng = -122.666432 where id = 'bc005098-acf8-4e5b-baa8-90b86f7c9a3e'; -- Waypost Bar & Venue, 3120 N Williams Ave
update venues set location_lat = 45.522782, location_lng = -122.684751 where id = 'd3be45b3-37d0-4ce8-9c47-6191253a33d8'; -- McMenamins Crystal Ballroom, 1332 W Burnside St

-- ── Deliberately NOT changed ─────────────────────────────────────────────────
-- Showbar (a87d7b40-e217-4961-8f1a-14856079d694, 13 events) -- its address is
--   "Southwest Naito Parkway" with no house number, already a known-bad row.
--   A street with no number geocodes to that street's junk centroid, so there
--   is nothing to re-geocode against. Needs a real address first.
-- Laurelhurst Park (2f46c251-ff97-4b5a-b1bb-0e6592cfc409) -- its address is the
--   intersection "SE Cesar E Chavez Blvd & Stark St", which Mapbox resolves to
--   SE Stark out at 122nd. Stored point is ~2mi south of the park. Both wrong;
--   needs a human who knows the park.
