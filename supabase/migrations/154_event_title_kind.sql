-- What a title actually names.
--
-- An event title is two different strings wearing the same coat: it either
-- names the ACT people are coming to see ("The Wood Brothers") or the OCCASION
-- they are coming to ("House Wednesdays"). The poster-face search discs need to
-- know which, because a genre word helps the first and ruins the second -- a
-- weekly DJ night was searching Google as "House Wednesday band" until now.
--
-- It was being guessed from the title with regexes, which agreed with a careful
-- reading on only 2 of 6 genuinely ambiguous events. The ingester can simply be
-- told to report it, so this is where that answer lands.
--
-- artist_name already exists and is where the named act goes. It pairs with
-- this: an 'occasion' can still have an artist_name (a resident DJ, a host),
-- and a tribute night has none -- "House of Bey: A Beyonce Celebration" is an
-- occasion with no artist_name, because Beyonce is not performing.

alter table events
  add column if not exists title_kind text
    check (title_kind is null or title_kind in ('performer', 'occasion'));

comment on column events.title_kind is
  'Whether title names the act (performer) or the event (occasion). Null = not yet determined; the client falls back to heuristics in src/lib/searchQuery.ts.';

-- Partial: the rows worth finding are the ones still unclassified.
create index if not exists events_title_kind_null_idx
  on events (id) where title_kind is null;
