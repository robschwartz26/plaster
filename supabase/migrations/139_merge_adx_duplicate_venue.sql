-- ADX got entered twice.
--
--   1b87a95f-acfc-48fa-a7e7-0cf098c5ffc4  "ADX Portland"
--     417 Southeast 11th Avenue, Portland, OR 97214   https://artdesignxchange.com/
--     created 2026-11-19
--
--   be4c2e3c-bedd-43a1-a862-4db32961f7fb  "ADX (Art Design Xchange)"
--     417 Southeast 11th Avenue, Portland, OR         http://artdesignxchange.com/
--     created 2026-11-30
--
-- Same street address, same Instagram handle, identical coordinates
-- (45.519779,-122.654919). The second row differs only by a missing ZIP
-- and http instead of https, which was enough for the ingester not to
-- recognise the venue it had itself created eleven days earlier.
--
-- The visible damage: two pins stacked on one point, each holding one of
-- ADX's two December shows, so tapping either showed half of what was on
-- at that address.
--
-- Keeping ADX Portland -- it has the complete address and the https site.
--
-- Checked before writing this: the losing row has no venue_sources row
-- (that table cascades on delete, so a scraper config would have gone
-- silently), no profile claiming it as a venue account, and no
-- ingest_orphans pointing at it. One event is the whole of it.

-- Move the event first. Deleting first would orphan it.
update events
   set venue_id = '1b87a95f-acfc-48fa-a7e7-0cf098c5ffc4'  -- ADX Portland
 where venue_id = 'be4c2e3c-bedd-43a1-a862-4db32961f7fb'; -- ADX (Art Design Xchange)

-- Guard: refuse to drop the row if anything still points at it. Cheap
-- insurance against a reference added between the check above and this
-- running.
do $$
declare n int;
begin
  select count(*) into n from events
   where venue_id = 'be4c2e3c-bedd-43a1-a862-4db32961f7fb';
  if n > 0 then
    raise exception 'ADX merge aborted: % event(s) still on the duplicate row', n;
  end if;
end $$;

delete from venues
 where id = 'be4c2e3c-bedd-43a1-a862-4db32961f7fb';
