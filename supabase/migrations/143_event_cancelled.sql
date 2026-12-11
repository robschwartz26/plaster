-- A show can stop happening, and until now Plaster had no way to say so.
--
-- sold_out already exists (061) and even has a user-reporting path (058): the
-- wall draws a chip and the night still happens. Cancelled is the other half --
-- the night does NOT happen -- and the only tools for it were deleting the
-- event or leaving it up and wrong. Deleting is worse than it looks: anyone who
-- RSVP'd loses it from their LINE UP with no explanation, which is exactly the
-- person who most needs telling.
--
-- So the row stays, carries a flag, and the card says so.
alter table events add column if not exists cancelled boolean not null default false;

-- Partial: the overwhelming majority of rows are false, and the only query that
-- wants this column is "which shows are off", so indexing the false side would
-- be a full copy of the table for nothing.
create index if not exists events_cancelled_idx on events (cancelled) where cancelled;
