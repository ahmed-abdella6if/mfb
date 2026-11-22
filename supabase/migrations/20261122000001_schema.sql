-- =====================================================================
-- M.F.B LLC – core schema
-- Tables, constraints, indexes, timestamps, helper functions, triggers
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. profiles  (one row per auth user; role controls dashboard access)
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  -- NULL = no dashboard access. Only 'admin' is used today; 'editor' is
  -- reserved for a future content-only role.
  role        text check (role in ('admin', 'editor')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Every new auth user gets a profile WITHOUT a role. A role can only be
-- granted by an existing admin (RLS) or by SQL in the Supabase dashboard.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role checks. SECURITY DEFINER so they can read profiles regardless of RLS
-- (avoids recursive policy evaluation).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'editor')
  );
$$;

-- Prevent anyone except an admin from changing roles (defence in depth on
-- top of RLS — blocks self-promotion even if a policy is misconfigured).
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null           -- service role / SQL editor bypass
     and not public.is_admin() then
    raise exception 'Only administrators can change roles';
  end if;
  if new.id = auth.uid() and old.role = 'admin' and new.role is distinct from 'admin' then
    raise exception 'Administrators cannot remove their own admin role';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- 2. site_settings  (singleton, public website configuration & copy)
-- ---------------------------------------------------------------------
create table public.site_settings (
  id             smallint primary key default 1 check (id = 1),
  company_name   text not null default 'M.F.B LLC',
  business_name  text not null default 'M.F.B LLC – Business Solution',
  tagline        text,
  logo_url       text,
  contact_email  text,
  phone          text,
  address        text,
  business_hours text,
  footer_text    text,
  social_links   jsonb not null default '{}'::jsonb,   -- {linkedin, facebook, instagram, x, youtube}
  nav_labels     jsonb not null default '{}'::jsonb,   -- {home, about, services, packages, how_it_works, faq, contact, cta}
  hero           jsonb not null default '{}'::jsonb,   -- home hero
  content        jsonb not null default '{}'::jsonb,   -- section & page copy
  images         jsonb not null default '{}'::jsonb,   -- page imagery URLs
  seo            jsonb not null default '{}'::jsonb,   -- per-route {title, description}
  updated_at     timestamptz not null default now(),
  updated_by     uuid references public.profiles (id) on delete set null
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Private notification settings (never readable by the public).
create table public.notification_settings (
  id                          smallint primary key default 1 check (id = 1),
  admin_notification_email    text,
  send_customer_confirmation  boolean not null default true,
  updated_at                  timestamptz not null default now()
);
create trigger notification_settings_updated_at before update on public.notification_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. services
-- ---------------------------------------------------------------------
create table public.services (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null check (char_length(title) between 1 and 160),
  short_title  text,
  summary      text not null default '',
  description  text not null default '',
  icon         text not null default 'briefcase',
  features     jsonb not null default '[]'::jsonb check (jsonb_typeof(features) = 'array'),
  benefits     jsonb not null default '[]'::jsonb check (jsonb_typeof(benefits) = 'array'),
  image_url    text,
  cta_label    text,
  sort_order   integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index services_active_order_idx on public.services (is_active, sort_order);
create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. packages  &  5. package_features
-- ---------------------------------------------------------------------
create table public.packages (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name         text not null check (char_length(name) between 1 and 120),
  description  text not null default '',
  badge        text,
  perfect_for  text,
  cta_label    text not null default 'Schedule 15-Min Call',
  cta_href     text not null default '/book-a-call',
  price_label  text,                               -- optional, e.g. "From $X / month"
  show_price   boolean not null default false,     -- pricing hidden by default
  is_featured  boolean not null default false,
  sort_order   integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index packages_active_order_idx on public.packages (is_active, sort_order);
create trigger packages_updated_at before update on public.packages
  for each row execute function public.set_updated_at();

create table public.package_features (
  id          uuid primary key default gen_random_uuid(),
  package_id  uuid not null references public.packages (id) on delete cascade,
  label       text not null check (char_length(label) between 1 and 200),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index package_features_package_idx on public.package_features (package_id, sort_order);

-- ---------------------------------------------------------------------
-- 6. process_steps
-- ---------------------------------------------------------------------
create table public.process_steps (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 160),
  description  text not null default '',
  sort_order   integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index process_steps_order_idx on public.process_steps (is_active, sort_order);
create trigger process_steps_updated_at before update on public.process_steps
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7. why_choose_us
-- ---------------------------------------------------------------------
create table public.why_choose_us (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 160),
  description  text not null default '',
  icon         text not null default 'check',
  sort_order   integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index why_choose_us_order_idx on public.why_choose_us (is_active, sort_order);
create trigger why_choose_us_updated_at before update on public.why_choose_us
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 8. faqs
-- ---------------------------------------------------------------------
create table public.faqs (
  id          uuid primary key default gen_random_uuid(),
  question    text not null check (char_length(question) between 1 and 300),
  answer      text not null default '',
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index faqs_order_idx on public.faqs (is_active, sort_order);
create trigger faqs_updated_at before update on public.faqs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 9. leads
-- ---------------------------------------------------------------------
create table public.leads (
  id                    uuid primary key default gen_random_uuid(),
  -- Idempotency key generated by the browser: a re-submitted form (double
  -- click, retry after network error) maps to the same lead.
  client_submission_id  uuid not null unique,
  full_name             text not null check (char_length(full_name) between 2 and 120),
  email                 text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone                 text check (phone is null or char_length(phone) <= 40),
  company               text check (company is null or char_length(company) <= 160),
  service_interest      text check (service_interest is null or service_interest in
                          ('Virtual Assistant','Acquisition','Enterprise','Cold Calling','Lead Generation','Customer Service','Not sure yet')),
  team_size             text check (team_size is null or team_size in ('Just me','2–5','6–15','16–50','50+')),
  preferred_date        date,
  preferred_time        text check (preferred_time is null or preferred_time in
                          ('Any time','9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM')),
  time_zone             text check (time_zone is null or time_zone in
                          ('Eastern (ET)','Central (CT)','Mountain (MT)','Pacific (PT)','Alaska (AKT)','Hawaii (HT)')),
  message               text check (message is null or char_length(message) <= 5000),
  consent               boolean not null check (consent = true),
  consent_at            timestamptz not null default now(),
  status                text not null default 'new'
                          check (status in ('new','contacted','qualified','call_scheduled','converted','not_interested')),
  is_important          boolean not null default false,
  is_read               boolean not null default false,
  next_follow_up_at     timestamptz,
  source                text not null default 'website',
  page_url              text,
  user_agent            text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status);
create index leads_service_idx on public.leads (service_interest);
create index leads_email_idx on public.leads (lower(email));
create index leads_unread_idx on public.leads (is_read) where is_read = false;
create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 10. lead_notes
-- ---------------------------------------------------------------------
create table public.lead_notes (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null,
  body        text not null check (char_length(body) between 1 and 5000),
  created_at  timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at desc);

-- ---------------------------------------------------------------------
-- 11. lead_activity
-- ---------------------------------------------------------------------
create table public.lead_activity (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  actor_id    uuid references public.profiles (id) on delete set null,
  type        text not null check (type in
                ('created','status_changed','note_added','updated','follow_up','marked_important','unmarked_important','email_sent','email_failed')),
  summary     text,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index lead_activity_lead_idx on public.lead_activity (lead_id, created_at desc);
create index lead_activity_created_idx on public.lead_activity (created_at desc);

-- ---------------------------------------------------------------------
-- 12. email_logs
-- ---------------------------------------------------------------------
create table public.email_logs (
  id                   uuid primary key default gen_random_uuid(),
  lead_id              uuid references public.leads (id) on delete set null,
  kind                 text not null check (kind in ('admin_notification','customer_confirmation')),
  recipient            text not null,
  status               text not null default 'pending' check (status in ('pending','sent','failed','skipped')),
  provider             text not null default 'resend',
  provider_message_id  text,
  error                text,
  attempts             integer not null default 0,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
-- One email of each kind per lead => no duplicate notifications.
create unique index email_logs_lead_kind_uniq on public.email_logs (lead_id, kind) where lead_id is not null;
create index email_logs_created_idx on public.email_logs (created_at desc);
create trigger email_logs_updated_at before update on public.email_logs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 13. privacy_policy  (singleton)
-- ---------------------------------------------------------------------
create table public.privacy_policy (
  id            smallint primary key default 1 check (id = 1),
  title         text not null default 'Privacy Policy',
  intro         text not null default '',
  sections      jsonb not null default '[]'::jsonb check (jsonb_typeof(sections) = 'array'), -- [{heading, body}]
  effective_date date,
  updated_at    timestamptz not null default now(),
  updated_by    uuid references public.profiles (id) on delete set null
);
create trigger privacy_policy_updated_at before update on public.privacy_policy
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Lead activity triggers (audit trail written by the database itself)
-- ---------------------------------------------------------------------
create or replace function public.log_lead_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    insert into public.lead_activity (lead_id, actor_id, type, summary)
    values (new.id, actor, 'created', 'Booking request submitted via ' || new.source);
    return new;
  end if;

  if new.status is distinct from old.status then
    insert into public.lead_activity (lead_id, actor_id, type, summary, details)
    values (new.id, actor, 'status_changed',
            'Status changed from ' || old.status || ' to ' || new.status,
            jsonb_build_object('from', old.status, 'to', new.status));
  end if;

  if new.is_important is distinct from old.is_important then
    insert into public.lead_activity (lead_id, actor_id, type, summary)
    values (new.id, actor,
            case when new.is_important then 'marked_important' else 'unmarked_important' end,
            case when new.is_important then 'Marked as important' else 'Removed important flag' end);
  end if;

  if (new.full_name, new.email, new.phone, new.company, new.service_interest, new.team_size,
      new.preferred_date, new.preferred_time, new.time_zone, new.message)
     is distinct from
     (old.full_name, old.email, old.phone, old.company, old.service_interest, old.team_size,
      old.preferred_date, old.preferred_time, old.time_zone, old.message) then
    insert into public.lead_activity (lead_id, actor_id, type, summary)
    values (new.id, actor, 'updated', 'Lead details edited');
  end if;

  return new;
end;
$$;

create trigger leads_log_insert after insert on public.leads
  for each row execute function public.log_lead_changes();
create trigger leads_log_update after update on public.leads
  for each row execute function public.log_lead_changes();

create or replace function public.log_lead_note()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.lead_activity (lead_id, actor_id, type, summary)
  values (new.lead_id, new.author_id, 'note_added', left(new.body, 140));
  return new;
end;
$$;
create trigger lead_notes_log after insert on public.lead_notes
  for each row execute function public.log_lead_note();

-- Notes always carry the real author.
create or replace function public.set_note_author()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    new.author_id := auth.uid();
  end if;
  return new;
end;
$$;
create trigger lead_notes_author before insert on public.lead_notes
  for each row execute function public.set_note_author();

create or replace function public.set_activity_actor()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and new.actor_id is null then
    new.actor_id := auth.uid();
  end if;
  return new;
end;
$$;
create trigger lead_activity_actor before insert on public.lead_activity
  for each row execute function public.set_activity_actor();

-- Dashboard statistics in one round-trip.
create or replace function public.lead_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;

  select jsonb_build_object(
    'total',          count(*),
    'new',            count(*) filter (where status = 'new'),
    'contacted',      count(*) filter (where status = 'contacted'),
    'qualified',      count(*) filter (where status = 'qualified'),
    'call_scheduled', count(*) filter (where status = 'call_scheduled'),
    'converted',      count(*) filter (where status = 'converted'),
    'not_interested', count(*) filter (where status = 'not_interested'),
    'unread',         count(*) filter (where not is_read),
    'last_30_days',   count(*) filter (where created_at >= now() - interval '30 days'),
    'by_service', coalesce((
        select jsonb_object_agg(coalesce(service_interest, 'Not specified'), c)
        from (select service_interest, count(*) c from public.leads group by service_interest) s
      ), '{}'::jsonb),
    'daily', coalesce((
        select jsonb_agg(jsonb_build_object('day', d::date, 'count', coalesce(c, 0)) order by d)
        from generate_series((now() at time zone 'utc')::date - 29, (now() at time zone 'utc')::date, interval '1 day') d
        left join (
          select (created_at at time zone 'utc')::date as lead_day, count(*) as c
          from public.leads
          where created_at >= now() - interval '31 days'
          group by 1
        ) x on x.lead_day = d::date
      ), '[]'::jsonb)
  ) into result
  from public.leads;

  return result;
end;
$$;

-- Atomically replace a package's feature list (used by the dashboard).
-- SECURITY INVOKER: RLS on package_features still applies (admins only).
create or replace function public.replace_package_features(p_package_id uuid, p_labels text[])
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  delete from public.package_features where package_id = p_package_id;
  insert into public.package_features (package_id, label, sort_order)
  select p_package_id, btrim(l), ord
  from unnest(p_labels) with ordinality as t(l, ord)
  where btrim(l) <> '';
end;
$$;
