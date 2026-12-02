-- Spitting Moose Ranch — initial schema.
-- Apply once Supabase is connected. Every table has RLS enabled.

create extension if not exists "pgcrypto";

-- ---------- Profiles & roles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','staff','admin')),
  full_name text,
  phone text,
  marketing_email_consent boolean not null default false,
  sms_consent boolean not null default false,
  consent_updated_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('staff','admin'));
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent customers from escalating their own role.
create or replace function public.protect_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_staff() then
    raise exception 'role changes require staff';
  end if;
  return new;
end $$;
drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role before update on public.profiles
for each row execute function public.protect_role();

-- ---------- Content ----------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  summary text, description text, image_url text,
  duration_minutes int,
  price_cents int check (price_cents is null or price_cents >= 0),
  price_unit text not null default 'per_person' check (price_unit in ('per_person','per_group','quote')),
  deposit_cents int check (deposit_cents is null or deposit_cents >= 0),
  capacity_min int not null default 1,
  capacity_max int not null default 1,
  min_age int,
  requirements text[] not null default '{}',
  waiver_required boolean not null default true,
  availability text not null default 'by_request',
  season_label text,
  status text not null default 'draft' check (status in ('draft','example','published')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.experience_sessions (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences(id) on delete cascade,
  starts_at timestamptz not null,
  capacity int not null check (capacity > 0),
  booked int not null default 0 check (booked >= 0),
  constraint session_capacity check (booked <= capacity)
);

create table if not exists public.meat_products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  livestock text not null,
  share_size text not null,
  summary text, description text, image_url text,
  pricing_model text not null check (pricing_model in ('hanging_weight','fixed')),
  price_per_lb_cents int, fixed_price_cents int,
  est_weight_lbs_min int, est_weight_lbs_max int,
  processing_fee_cents int not null default 0,
  deposit_cents int not null check (deposit_cents >= 0),
  inventory_total int not null default 0 check (inventory_total >= 0),
  inventory_reserved int not null default 0 check (inventory_reserved >= 0),
  season_label text, fulfillment text,
  status text not null default 'draft' check (status in ('draft','example','published')),
  sort_order int not null default 0,
  constraint inventory_nonnegative check (inventory_reserved <= inventory_total)
);

create table if not exists public.pickup_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  location text not null,
  capacity int not null default 10,
  booked int not null default 0,
  constraint pickup_capacity check (booked <= capacity)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null, date_label text, starts_at timestamptz,
  description text, image_url text,
  status text not null default 'draft'
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null, author text not null, context text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_url text not null, alt text not null, sort_order int not null default 0
);

create table if not exists public.knowledge_entries (
  id uuid primary key default gen_random_uuid(),
  topic text not null, question text not null, answer text not null,
  verified boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------- Transactions ----------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  experience_id uuid not null references public.experiences(id),
  session_id uuid references public.experience_sessions(id),
  contact_name text not null, contact_email text not null, contact_phone text,
  party_size int not null check (party_size > 0 and party_size <= 200),
  preferred_date date,
  notes text,
  status text not null default 'requested'
    check (status in ('requested','awaiting_payment','confirmed','waitlisted','cancelled','completed')),
  amount_due_cents int not null default 0,
  amount_paid_cents int not null default 0,
  stripe_checkout_session_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  product_id uuid not null references public.meat_products(id),
  quantity int not null check (quantity between 1 and 4),
  contact_name text not null, contact_email text not null, contact_phone text,
  pickup_slot_id uuid references public.pickup_slots(id),
  cut_instructions text,
  status text not null default 'reserved'
    check (status in ('reserved','deposit_paid','processing','final_invoiced','paid','ready','picked_up','cancelled')),
  deposit_cents int not null,
  est_total_min_cents int, est_total_max_cents int,
  final_hanging_weight_lbs numeric(7,2),
  final_total_cents int,
  amount_paid_cents int not null default 0,
  stripe_checkout_session_id text unique,
  reserved_until timestamptz not null default now() + interval '30 minutes',
  created_at timestamptz not null default now()
);

create table if not exists public.waivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  reservation_id uuid references public.reservations(id) on delete set null,
  experience_slug text not null,
  participant_name text not null,
  guardian_name text,
  is_minor boolean not null default false,
  signature text not null,
  waiver_version text not null,
  signed_ip text,
  signed_at timestamptz not null default now()
);

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('experience','meat')),
  item_slug text not null,
  name text not null, email text not null, phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  consent_text text not null,
  consented_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'contact' check (source in ('contact','concierge','group')),
  name text not null, email text not null, phone text,
  topic text, message text not null,
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.communications_log (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('email','sms')),
  recipient text not null, template text not null,
  status text not null, provider_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

-- ---------- Atomic inventory ----------
-- Single conditional UPDATE: two concurrent buyers can never oversell.
create or replace function public.reserve_meat_share(p_product_id uuid, p_qty int)
returns boolean language plpgsql security definer set search_path = public as $$
declare updated int;
begin
  if p_qty < 1 or p_qty > 4 then return false; end if;
  update public.meat_products
     set inventory_reserved = inventory_reserved + p_qty
   where id = p_product_id and status = 'published'
     and inventory_total - inventory_reserved >= p_qty;
  get diagnostics updated = row_count;
  return updated = 1;
end $$;

create or replace function public.release_meat_share(p_product_id uuid, p_qty int)
returns void language sql security definer set search_path = public as $$
  update public.meat_products
     set inventory_reserved = greatest(0, inventory_reserved - p_qty)
   where id = p_product_id;
$$;

revoke execute on function public.reserve_meat_share(uuid,int) from public, anon, authenticated;
revoke execute on function public.release_meat_share(uuid,int) from public, anon, authenticated;

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.site_content enable row level security;
alter table public.experiences enable row level security;
alter table public.experience_sessions enable row level security;
alter table public.meat_products enable row level security;
alter table public.pickup_slots enable row level security;
alter table public.events enable row level security;
alter table public.testimonials enable row level security;
alter table public.gallery_images enable row level security;
alter table public.knowledge_entries enable row level security;
alter table public.reservations enable row level security;
alter table public.orders enable row level security;
alter table public.waivers enable row level security;
alter table public.waitlist enable row level security;
alter table public.subscribers enable row level security;
alter table public.inquiries enable row level security;
alter table public.communications_log enable row level security;
alter table public.stripe_events enable row level security;

-- Profiles: own row, staff all.
create policy profiles_self_select on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy profiles_self_update on public.profiles for update using (id = auth.uid() or public.is_staff());

-- Public content: read published/example, staff manage.
create policy site_content_read on public.site_content for select using (true);
create policy site_content_staff on public.site_content for all using (public.is_staff()) with check (public.is_staff());
create policy experiences_read on public.experiences for select using (status in ('published','example') or public.is_staff());
create policy experiences_staff on public.experiences for all using (public.is_staff()) with check (public.is_staff());
create policy sessions_read on public.experience_sessions for select using (true);
create policy sessions_staff on public.experience_sessions for all using (public.is_staff()) with check (public.is_staff());
create policy meat_read on public.meat_products for select using (status in ('published','example') or public.is_staff());
create policy meat_staff on public.meat_products for all using (public.is_staff()) with check (public.is_staff());
create policy pickup_read on public.pickup_slots for select using (true);
create policy pickup_staff on public.pickup_slots for all using (public.is_staff()) with check (public.is_staff());
create policy events_read on public.events for select using (status in ('published','example') or public.is_staff());
create policy events_staff on public.events for all using (public.is_staff()) with check (public.is_staff());
create policy testimonials_read on public.testimonials for select using (approved or public.is_staff());
create policy testimonials_staff on public.testimonials for all using (public.is_staff()) with check (public.is_staff());
create policy gallery_read on public.gallery_images for select using (true);
create policy gallery_staff on public.gallery_images for all using (public.is_staff()) with check (public.is_staff());
create policy knowledge_read on public.knowledge_entries for select using (true);
create policy knowledge_staff on public.knowledge_entries for all using (public.is_staff()) with check (public.is_staff());

-- Customer-owned records: owner reads, staff manage. Inserts happen server-side with the service role.
create policy reservations_owner on public.reservations for select using (user_id = auth.uid() or public.is_staff());
create policy reservations_staff on public.reservations for all using (public.is_staff()) with check (public.is_staff());
create policy orders_owner on public.orders for select using (user_id = auth.uid() or public.is_staff());
create policy orders_staff on public.orders for all using (public.is_staff()) with check (public.is_staff());
create policy waivers_owner on public.waivers for select using (user_id = auth.uid() or public.is_staff());

-- Staff-only operational data.
create policy waitlist_staff on public.waitlist for all using (public.is_staff()) with check (public.is_staff());
create policy subscribers_staff on public.subscribers for all using (public.is_staff()) with check (public.is_staff());
create policy inquiries_staff on public.inquiries for all using (public.is_staff()) with check (public.is_staff());
create policy comms_staff on public.communications_log for select using (public.is_staff());
-- stripe_events: no policies — service role only.
