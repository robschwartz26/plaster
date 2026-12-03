-- Showbar: the real address, and the pin that follows from it.
--
-- Held back from migration 136 because the stored address was the bare street
-- "Southwest Naito Parkway" — no house number, nothing to verify a geocode
-- against, and the long-standing known-bad row called out in CLAUDE.md. Rob
-- supplied the actual address.
--
-- 1300 SE Stark St is the Revolution Hall building, so Showbar now shares
-- Revolution Hall's coordinate. That is correct, not a regression of the
-- stacking this migration's predecessor undid: these are two venues at one
-- street address, not two venues the geocoder gave up on.
--
-- Coordinate re-geocoded from the new address and accepted on an exact
-- house-number match (Mapbox returned address=1300, place_type=address),
-- the same bar the hardened geocodeAddress() now holds every write to.

update venues
   set address      = '1300 SE Stark St Ste 101, Portland, OR 97214',
       location_lat = 45.519074,
       location_lng = -122.652289
 where id = 'a87d7b40-e217-4961-8f1a-14856079d694';  -- Showbar
