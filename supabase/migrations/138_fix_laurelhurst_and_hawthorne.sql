-- The last two venues held back from migration 136.
--
-- Both addresses were unverifiable rather than merely wrong, which is why 136
-- left them alone instead of guessing. Rob supplied the street addresses.

-- ── Laurelhurst Park ─────────────────────────────────────────────────────────
-- Was carrying an intersection, "SE Cesar E Chavez Blvd & Stark St", which
-- Mapbox answers with SE Stark out at 122nd Ave — five miles east. The stored
-- point was a separate guess about two miles south of the park. A street
-- address resolves cleanly: Mapbox returned address=3900, place_type=address.
update venues
   set address      = '3900 SE Stark St, Portland, OR 97214',
       location_lat = 45.519293,
       location_lng = -122.623048
 where id = '2f46c251-ff97-4b5a-b1bb-0e6592cfc409';  -- Laurelhurst Park

-- ── Hawthorne Theatre ────────────────────────────────────────────────────────
-- The COORDINATE is already correct and is deliberately not touched here: 136
-- set it from the César E. Chávez form of the same address, verified on an
-- exact house-number match.
--
-- The ADDRESS is what needed fixing. Mapbox does not index numbers on "SE 39th
-- Ave" — the street is filed under its current name — so "1507 SE 39th Ave"
-- comes back with no house number at all, and the hardened geocodeAddress()
-- correctly refuses it. Stored as it was, this row could never be re-geocoded
-- and would silently lose its pin the next time anything tried.
--
-- Chávez Blvd first so the lookup succeeds, 39th Ave kept in parentheses
-- because that is what the street is called on the posters. Verified: the
-- full string below still returns address=1507 at the same point.
update venues
   set address = '1507 SE Cesar E Chavez Blvd (SE 39th Ave), Portland, OR 97214'
 where id = 'fa0e2507-1cea-403c-9204-958aba421a3b';  -- Hawthorne Theatre
