-- Under the Stars — Pondside Teepee Retreat: demand-validation waitlist.
-- Depends on 001_init.sql (public.is_staff()). No payments or deposits are collected.
begin;

create table if not exists public.teepee_waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null unique check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 30),
  guests int not null check (guests between 1 and 8),
  preferred_season text not null check (preferred_season in ('spring', 'summer', 'fall', 'winter', 'flexible')),
  stay_length text not null check (stay_length in ('1_night', '2_nights', '3_4_nights', '5_plus_nights')),
  budget_band text check (budget_band is null or budget_band in ('under_200', '200_350', '350_500', '500_plus')),
  launch_updates boolean not null default true,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists teepee_waitlist_created_idx on public.teepee_waitlist (created_at desc);

alter table public.teepee_waitlist enable row level security;

-- Visitors never touch this table directly: submissions are written server-side with the service role.
revoke all on public.teepee_waitlist from anon, authenticated;
grant select, update, delete on public.teepee_waitlist to authenticated;
grant all on public.teepee_waitlist to service_role;

create policy teepee_waitlist_staff on public.teepee_waitlist
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

commit;
