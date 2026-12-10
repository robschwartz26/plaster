-- 33 venues held no coordinate at all, so the map left them out entirely --
-- MapScreen filters on .not(location_lat, is, null). Thirteen of them had
-- upcoming events, Dante's among them with eighteen. Not misplaced: absent.
--
-- This is the hardened geocoder working as designed and nobody finishing the
-- job. Since migration 136 the rule has been that a venue it cannot verify is
-- left unpinned rather than guessed at, which is right -- but nothing ever went
-- back to fill in the ones that would verify perfectly well.
--
-- Each of the 26 below was re-geocoded under that same guard: Mapbox returned
-- the house number unchanged, the feature is an address or POI, and the point
-- lands inside Oregon or south-west Washington. Zero were rejected.
--
-- Five more are given as intersections ("NE Dekum St & NE Durham Ave") or with
-- the number spelled out ("One University Blvd"). Those have no house number to
-- check, so they go through the other half of the same guard, the one
-- adminShared.ts already carries: an intersection is accepted only when BOTH
-- cross streets come back in Mapbox's own place_name, and a spelled number is
-- rewritten as a digit and verified normally. All five passed; their addresses
-- are normalised here too, so they will re-verify in future.
--
-- Two stay unpinned, correctly, and should: Various Locations is not a place,
-- and The Victorian Belle Mansion has no address beyond "Portland, OR". Both
-- were deliberately NULLed in 136 and neither has an upcoming event.

update venues set location_lat = 45.516569, location_lng = -122.681516 where id = '99c24f52-3c8c-4a90-b6e1-4b0130d9c2e2';  -- Hatfield Hall
update venues set location_lat = 45.450177, location_lng = -122.670143 where id = '954c2fa1-06e8-4220-beeb-e4c56c0957e1';  -- Lewis & Clark College
update venues set location_lat = 45.515856, location_lng = -122.682311 where id = '7db0ee64-cee6-4bd3-a48a-5e1cfc930c67';  -- Oregon Historical Society
update venues set location_lat = 45.497081, location_lng = -122.671412 where id = 'b62d84e1-7ad8-40e9-9480-d2e0e3cb60a1';  -- Elizabeth Caruthers Park
update venues set location_lat = 45.480971, location_lng = -122.568368 where id = 'c8c64136-0a34-4dc7-8226-a53d10b8ef1d';  -- Lents International Farmers Market
update venues set location_lat = 45.478955, location_lng = -122.614972 where id = 'dfe563f7-938d-4c78-a9a1-1c0675e37ff2';  -- Woodstock Farmers Market
update venues set location_lat = 45.476826, location_lng = -122.694942 where id = '29fe92d4-d082-4fcf-82f1-843e60f855f1';  -- Hillsdale Farmers' Market
update venues set location_lat = 45.535801, location_lng = -122.617481 where id = 'e4430fc4-a542-4a80-b3ec-418f14e86b44';  -- Hollywood Farmers Market
update venues set location_lat = 45.526251, location_lng = -122.688126 where id = '788f2371-3786-4bbd-81d3-327b1a578916';  -- McMenamins Mission Theater
update venues set location_lat = 45.564507, location_lng = -122.629792 where id = 'c41c3b98-b27e-4c08-8962-e744c26be3f9';  -- McMenamins Kennedy School
update venues set location_lat = 45.519472, location_lng = -122.676331 where id = '3a1272bd-8186-4a94-aae8-12959f5e566c';  -- Jack London Revue
update venues set location_lat = 45.515127, location_lng = -122.685612 where id = '66f0d6aa-abe3-49b8-848a-291ed70cd96c';  -- The Old Church Concert Hall
update venues set location_lat = 45.519917, location_lng = -122.676549 where id = 'b0876509-7d4f-4010-b0e7-9de325a6ad2e';  -- Kelly's Olympian
update venues set location_lat = 45.551131, location_lng = -122.675849 where id = '2f1c4b3f-5171-41f2-9615-6362ff49b3cd';  -- The Siren Theater
update venues set location_lat = 45.522346, location_lng = -122.681393 where id = '0b204ef8-a91a-4bde-87df-cdbb7facc391';  -- Living Room Theaters
update venues set location_lat = 45.519516, location_lng = -122.636337 where id = 'a6e3b848-cfd4-43cf-9482-139d027e6bd9';  -- The Goodfoot
update venues set location_lat = 45.522895, location_lng = -122.673721 where id = 'f0136ffd-82c7-4073-bfe9-f01f23540bee';  -- Dante's
update venues set location_lat = 45.523372, location_lng = -122.676674 where id = 'f74364fa-4249-481a-9d05-db9d372224f2';  -- Star Theater
update venues set location_lat = 45.523189, location_lng = -122.681443 where id = 'f5497171-18e7-4af2-85c0-209290a4a267';  -- Powell's City of Books
update venues set location_lat = 45.582593, location_lng = -122.687556 where id = 'dfba578a-5e44-4a6a-a613-e6e45a9ab322';  -- The World Famous Kenton Club
update venues set location_lat = 45.522782, location_lng = -122.684751 where id = 'cb4ebab5-4a7f-47c3-b5eb-1376b7ebebe0';  -- Lola's Room
update venues set location_lat = 45.601590, location_lng = -121.181990 where id = '926d9ff2-33ae-4ef0-b766-720177614792';  -- Granada Theater
update venues set location_lat = 45.495607, location_lng = -122.811457 where id = '44ad72a7-e30e-4082-aa0a-0a413b9ea22d';  -- Powell's Books at Cedar Hills Crossing
update venues set location_lat = 45.552550, location_lng = -122.680692 where id = '82c87dec-623a-48e3-b2db-542e1d688fb8';  -- The Alibi
update venues set location_lat = 45.515554, location_lng = -122.664531 where id = 'ce582062-0096-4092-b221-28255a4231ac';  -- The Den
update venues set location_lat = 45.522775, location_lng = -122.658089 where id = '6c146439-46a7-4143-b14d-41ebd5d8c94a';  -- Nova PDX

-- intersections + spelled-out number, verified by the cross-street rule
update venues set location_lat = 45.571780, location_lng = -122.656679, address = 'NE Dekum St & NE Durham Ave, Portland, OR' where id = '488d8b06-a703-45bd-aa37-884f637b31d4';  -- Woodlawn Farmers Market
update venues set location_lat = 45.583106, location_lng = -122.686899, address = 'N McClellan St & N Denver Ave, Portland, OR' where id = '3d589323-cb5c-455e-80ab-6a44dcbbed2f';  -- Kenton Farmers Market
update venues set location_lat = 45.591292, location_lng = -122.750675, address = 'N Charleston Ave & N Central St, Portland, OR' where id = 'f4a22220-1f8d-41a7-a82e-d7846e218838';  -- St. Johns Farmers Market
update venues set location_lat = 45.557304, location_lng = -122.658570, address = 'NE 7th Ave & NE Wygant St, Portland, OR' where id = '0aa96d3e-baf2-4b7b-9fff-d45fe35ef111';  -- King Farmers Market
update venues set location_lat = 45.319639, location_lng = -118.092204, address = '1 University Blvd, La Grande, OR 97850' where id = '27e42cd8-df45-44ad-9fb8-7d3237cab53b';  -- Eastern Oregon University
