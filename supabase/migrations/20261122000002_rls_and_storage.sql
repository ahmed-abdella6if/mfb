-- =====================================================================
-- M.F.B LLC – Row Level Security, grants and storage
--
-- Rules:
--  * Anonymous visitors can READ published (is_active) website content.
--  * Anonymous visitors can NOT read, insert, update or delete leads
--    directly. Booking requests go through the `submit-lead` Edge Function,
--    which validates input server-side and writes with the service role.
--  * Only authenticated users whose profile role = 'admin' can read and
--    manage leads, notes, activity, email logs and modify content.
-- =====================================================================

alter table public.profiles              enable row level security;
alter table public.site_settings         enable row level security;
alter table public.notification_settings enable row level security;
alter table public.services              enable row level security;
alter table public.packages              enable row level security;
alter table public.package_features      enable row level security;
alter table public.process_steps         enable row level security;
alter table public.why_choose_us         enable row level security;
alter table public.faqs                  enable row level security;
alter table public.leads                 enable row level security;
alter table public.lead_notes            enable row level security;
alter table public.lead_activity         enable row level security;
alter table public.email_logs            enable row level security;
alter table public.privacy_policy        enable row level security;

-- Tighten default grants: anon gets SELECT on public content only.
revoke all on all tables in schema public from anon;
grant select on public.site_settings, public.services, public.packages, public.package_features,
                public.process_steps, public.why_choose_us, public.faqs, public.privacy_policy
  to anon;

revoke execute on function public.lead_stats() from anon, public;
grant execute on function public.lead_stats() to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: admin read all" on public.profiles
  for select to authenticated using (public.is_admin());
create policy "profiles: admin update" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- No insert policy: profiles are created only by the auth trigger.
-- No delete policy: deleting the auth user cascades.

-- ---------------------------------------------------------------------
-- Singletons
-- ---------------------------------------------------------------------
create policy "site_settings: public read" on public.site_settings
  for select to anon, authenticated using (true);
create policy "site_settings: admin write" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "notification_settings: admin read" on public.notification_settings
  for select to authenticated using (public.is_admin());
create policy "notification_settings: admin write" on public.notification_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "privacy_policy: public read" on public.privacy_policy
  for select to anon, authenticated using (true);
create policy "privacy_policy: admin write" on public.privacy_policy
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Content collections (same pattern for each)
-- ---------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['services','packages','process_steps','why_choose_us','faqs'] loop
    execute format(
      'create policy "%1$s: public read active" on public.%1$I for select to anon, authenticated using (is_active or public.is_admin());', t);
    execute format(
      'create policy "%1$s: admin insert" on public.%1$I for insert to authenticated with check (public.is_admin());', t);
    execute format(
      'create policy "%1$s: admin update" on public.%1$I for update to authenticated using (public.is_admin()) with check (public.is_admin());', t);
    execute format(
      'create policy "%1$s: admin delete" on public.%1$I for delete to authenticated using (public.is_admin());', t);
  end loop;
end $$;

-- Features are visible when their package is visible.
create policy "package_features: public read" on public.package_features
  for select to anon, authenticated using (
    public.is_admin() or exists (
      select 1 from public.packages p where p.id = package_id and p.is_active
    )
  );
create policy "package_features: admin insert" on public.package_features
  for insert to authenticated with check (public.is_admin());
create policy "package_features: admin update" on public.package_features
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "package_features: admin delete" on public.package_features
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Leads & related — admin only. (Public inserts happen via Edge Function
-- using the service role, which bypasses RLS after server validation.)
-- ---------------------------------------------------------------------
create policy "leads: admin select" on public.leads
  for select to authenticated using (public.is_admin());
create policy "leads: admin update" on public.leads
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "leads: admin delete" on public.leads
  for delete to authenticated using (public.is_admin());

create policy "lead_notes: admin select" on public.lead_notes
  for select to authenticated using (public.is_admin());
create policy "lead_notes: admin insert" on public.lead_notes
  for insert to authenticated with check (public.is_admin());
create policy "lead_notes: admin delete" on public.lead_notes
  for delete to authenticated using (public.is_admin());

create policy "lead_activity: admin select" on public.lead_activity
  for select to authenticated using (public.is_admin());
create policy "lead_activity: admin insert follow-ups" on public.lead_activity
  for insert to authenticated with check (public.is_admin() and type = 'follow_up');

create policy "email_logs: admin select" on public.email_logs
  for select to authenticated using (public.is_admin());

-- Realtime "new lead" indicator in the dashboard (RLS still applies).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.leads;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Storage: public bucket for logo & website images, admin-only writes
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-assets', 'site-assets', true, 5242880,
        array['image/png','image/jpeg','image/webp','image/svg+xml','image/gif'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- No public SELECT policy: files in a public bucket are served by URL
-- without one, and a SELECT policy would let anyone list every file.
create policy "site-assets: admin read" on storage.objects
  for select to authenticated using (bucket_id = 'site-assets' and public.is_admin());
create policy "site-assets: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-assets' and public.is_admin());
create policy "site-assets: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'site-assets' and public.is_admin());
create policy "site-assets: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'site-assets' and public.is_admin());

revoke execute on function public.replace_package_features(uuid, text[]) from anon, public;
grant execute on function public.replace_package_features(uuid, text[]) to authenticated;
