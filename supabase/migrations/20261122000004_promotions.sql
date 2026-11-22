-- =====================================================================
-- M.F.B LLC – Promotional campaigns
-- Managed in Admin → Promotional Campaigns. No discounts or prices are
-- stored or applied here: campaigns are messaging only, and special rates
-- are quoted individually for selected services/packages.
-- =====================================================================

create table public.promotions (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name                   text not null check (char_length(name) between 1 and 120),   -- e.g. "Limited-Time Year-End Offers"
  eyebrow                text,
  headline               text not null check (char_length(headline) between 1 and 200),
  description            text not null default '',                                     -- paragraphs separated by a blank line
  occasions              jsonb not null default '[]'::jsonb check (jsonb_typeof(occasions) = 'array'),
  expiration_message     text,
  terms_note             text,                                                         -- "applies to selected services…"
  cta_label              text not null default 'Claim Your Seasonal Offer',
  cta_href               text not null default '/book-a-call',
  starts_at              timestamptz,                                                  -- optional scheduled start
  ends_at                timestamptz not null,
  show_countdown         boolean not null default true,
  auto_hide_after_expiry boolean not null default true,
  -- Announcement bar (site-wide)
  show_announcement_bar  boolean not null default true,
  announcement_text      text,
  -- Where page sections appear: home | packages | services | service_pages | book_a_call
  display_pages          text[] not null default array['home','packages']::text[],
  -- Subtle badge on selected package cards / service pages
  badge_label            text,
  badge_package_slugs    text[] not null default '{}'::text[],
  service_slugs          text[] not null default '{}'::text[],
  sort_order             integer not null default 0,
  is_active              boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  constraint promotions_dates_chk check (starts_at is null or starts_at < ends_at),
  constraint promotions_pages_chk check (
    display_pages <@ array['home','packages','services','service_pages','book_a_call']::text[]
  )
);
create index promotions_live_idx on public.promotions (is_active, ends_at);
create trigger promotions_updated_at before update on public.promotions
  for each row execute function public.set_updated_at();

alter table public.promotions enable row level security;
grant select on public.promotions to anon;

-- Visitors only ever receive campaigns that are switched on, have started,
-- and (when auto-hide is on) have not expired — enforced by the database,
-- so an expired offer can never be shown even by an outdated browser cache
-- once content refreshes.
create policy "promotions: public read live" on public.promotions
  for select to anon, authenticated using (
    public.is_admin()
    or (
      is_active
      and (starts_at is null or starts_at <= now())
      and (not auto_hide_after_expiry or ends_at > now())
    )
  );
create policy "promotions: admin insert" on public.promotions
  for insert to authenticated with check (public.is_admin());
create policy "promotions: admin update" on public.promotions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "promotions: admin delete" on public.promotions
  for delete to authenticated using (public.is_admin());

-- Which campaign (if any) a booking request came from.
alter table public.leads
  add column campaign text check (campaign is null or campaign ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
create index leads_campaign_idx on public.leads (campaign) where campaign is not null;

-- Seed: the year-end campaign (official copy supplied by M.F.B LLC).
-- Ends at the close of December 31, 2026, U.S. Eastern Time.
insert into public.promotions (
  slug, name, eyebrow, headline, description, occasions, expiration_message, terms_note,
  cta_label, cta_href, ends_at, show_countdown, auto_hide_after_expiry,
  show_announcement_bar, announcement_text, display_pages,
  badge_label, badge_package_slugs, service_slugs, sort_order, is_active
) values (
  'year-end-offers',
  'Limited-Time Year-End Offers',
  'Limited-Time Year-End Offers',
  'Close More Deals. Spend Less This Season.',
  'Celebrate the holiday season with exclusive savings on our real estate support services.' || chr(10) || chr(10) ||
  'In celebration of Thanksgiving, Black Friday, and the final quarter of the year, M.F.B LLC is offering special discounted rates on selected service packages.' || chr(10) || chr(10) ||
  'Whether you''re looking for dedicated Virtual Assistants, Real Estate Cold Calling, or Lead Generation, now is the perfect time to scale your business for less.',
  jsonb_build_array('Thanksgiving', 'Black Friday', 'Final Quarter', 'Year-End Business Offers'),
  'These exclusive seasonal offers are available through December 31, 2026.',
  'Special rates apply to selected services and packages only. Your rate is confirmed in your custom quote.',
  'Claim Your Seasonal Offer',
  '/book-a-call?offer=year-end-offers',
  timestamptz '2026-12-31 23:59:59 America/New_York',
  true, true,
  true, 'Limited-Time Year-End Offers: special rates on selected real estate support services.',
  array['home','packages','services','service_pages','book_a_call'],
  'Seasonal Offer',
  array['virtual-assistant'],
  array['virtual-assistant','cold-calling','lead-generation'],
  1, true
)
on conflict (slug) do nothing;
