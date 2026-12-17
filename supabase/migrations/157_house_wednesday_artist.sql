-- House Wednesday (Nova PDX) is a deep-house night with rotating guest DJs.
-- The artist_name backfill (155) named its organizer, Shay Baca, as the act,
-- which sent the poster's Spotify disc to search the organizer. An occasion
-- with no single act has no artist: clear it so the poster shows only Google.
update public.events
   set artist_name = null
 where title = 'House Wednesday'
   and artist_name = 'Shay Baca';
