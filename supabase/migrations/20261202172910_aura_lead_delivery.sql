begin;
alter table public.inquiries
  add column if not exists dedupe_key text,
  add column if not exists contact_consent_at timestamptz,
  add column if not exists email_status text not null default 'pending',
  add column if not exists email_sent_at timestamptz,
  add column if not exists email_provider_id text;
create unique index if not exists inquiries_dedupe_key on public.inquiries(dedupe_key) where dedupe_key is not null;
alter table public.communications_log
  add column if not exists inquiry_id uuid references public.inquiries(id),
  add column if not exists idempotency_key text,
  add column if not exists sent_at timestamptz,
  add column if not exists error_message text;
create unique index if not exists communications_idempotency on public.communications_log(idempotency_key) where idempotency_key is not null;

-- Operational records never have an anonymous API grant; staff policies still apply.
revoke all on public.inquiries, public.communications_log, public.teepee_waitlist from anon;
grant select, update, delete on public.inquiries to authenticated;
grant select on public.communications_log to authenticated;
grant all on public.inquiries, public.communications_log, public.teepee_waitlist to service_role;
grant execute on function public.reserve_meat_share(uuid,int) to service_role;
grant execute on function public.release_meat_share(uuid,int) to service_role;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_role() from public, anon, authenticated;

-- Updates cannot change the owner ID or grant a higher role through a customer session.
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_staff())
  with check (id = (select auth.uid()) or public.is_staff());
commit;
