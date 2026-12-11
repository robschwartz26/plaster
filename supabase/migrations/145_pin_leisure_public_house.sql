-- Leisure Public House had no address at all and no coordinate, so it could
-- never reach the map. The last of the three venues left unpinned after 142
-- that names a real, fixed place.
--
-- Address supplied by Rob, then geocoded and checked the way acceptGeocode()
-- checks: Mapbox returned a single feature carrying house number 8002, the
-- signal that separates a real rooftop from a street-centre guess.
--
--   8002 N Lombard St  ->  45.589090, -122.748262   (St Johns)
--
-- Its neighbourhood was already "North" and agrees with that latitude, so it
-- is left alone.
update venues
set address       = '8002 N Lombard St, Portland, OR 97203',
    location_lat  = 45.589090,
    location_lng  = -122.748262
where id = '4d157560-95d7-44c2-8832-a1505244ab71';
