-- Visitor pins for the World Map (https://syuhadabahri.github.io/world-map/)
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Visitors (anon key) can only ADD a pin and READ visible pins. They cannot edit or delete.
-- To remove a pin: Table Editor → visitor_pins → delete the row, or set "hidden" to true.

create table if not exists public.visitor_pins (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text check (name is null or (char_length(name) between 1 and 40 and name !~* '(https?://|www\.|<|>)')),
  country    char(2) not null check (country ~ '^[A-Z]{2}$'),
  lat        numeric(4,1) not null check (lat between -90 and 90),   -- rounded to 0.1° (about 11 km)
  lon        numeric(4,1) not null check (lon between -180 and 180),
  hidden     boolean not null default false
);

alter table public.visitor_pins enable row level security;

drop policy if exists "read visible pins" on public.visitor_pins;
create policy "read visible pins" on public.visitor_pins
  for select to anon, authenticated using (hidden = false);

drop policy if exists "add a pin" on public.visitor_pins;
create policy "add a pin" on public.visitor_pins
  for insert to anon, authenticated with check (hidden = false);

-- Visitors may only send these four columns, and only read these six.
revoke all on public.visitor_pins from anon, authenticated;
grant insert (name, country, lat, lon) on public.visitor_pins to anon, authenticated;
grant select (id, created_at, name, country, lat, lon) on public.visitor_pins to anon, authenticated;

-- Simple brakes against spam: at most 20 new pins a minute and 5,000 in total.
create or replace function public.visitor_pins_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.visitor_pins where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Too many pins right now, try again in a minute';
  end if;
  if (select count(*) from public.visitor_pins) >= 5000 then
    raise exception 'The map is full';
  end if;
  return new;
end $$;

drop trigger if exists visitor_pins_limit on public.visitor_pins;
create trigger visitor_pins_limit before insert on public.visitor_pins
  for each row execute function public.visitor_pins_limit();
