-- The Victorian Belle Mansion had "Portland, OR" as its address and no
-- coordinate at all, so it could not appear on the map. One of three venues
-- left unpinned after 142; this is the one Rob could name from memory.
--
-- Address supplied by Rob, then geocoded and checked the way acceptGeocode()
-- checks: Mapbox returned a single feature carrying house number 1441, which
-- is the only signal that distinguishes a real rooftop from a street-centre or
-- neighbourhood-centroid guess.
--
--   1441 N McClellan St  ->  45.583283, -122.682346
--
-- The existing neighbourhood ("North") already agrees with that latitude, so
-- it is left alone.
update venues
set address       = '1441 N McClellan St, Portland, OR 97217',
    location_lat  = 45.583283,
    location_lng  = -122.682346
where id = 'f565e6ea-859a-4f5b-8a07-5f6d290312ed';
