-- Mississippi Studios sat ~430m from its own front door: 45.5484,-122.6793
-- against a real 45.551442,-122.675779 for 3939 N Mississippi Ave. Reported by
-- a user, not caught by us.
--
-- The geometry gave it away before the geocoder did. 3939 is north of 3552
-- (Atlantis Lounge, at 45.548622,-122.675305), so it must have the HIGHER
-- latitude; it had the lower. And N Mississippi Ave runs north-south, so both
-- must share a longitude to three or four places; this one was 0.004 west,
-- about 310m off the street entirely.
--
-- Why migration 136 missed it: that audit flagged venues more than 0.4 miles
-- from their address, and 430m is 0.27. The threshold was set to catch the
-- fifteen venues stacked on the Portland city centroid, which were miles out.
-- It was never tight enough to catch a merely-wrong pin.
--
-- Re-geocoded through the same guard adminShared.ts now applies: types=address,
-- and the house number has to come back unchanged. Mapbox returned
-- "3939 North Mississippi Avenue, Portland, Oregon 97227" with address='3939',
-- place_type=['address'], relevance 1.

update venues
   set location_lat = 45.551442,
       location_lng = -122.675779
 where id = 'f0c24a12-d64d-4144-8a16-f110113f7c0f';  -- Mississippi Studios
