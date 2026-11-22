# M.F.B LLC – Business Solution

Multi-page corporate website, admin dashboard (CMS + lead management) and booking pipeline for **M.F.B LLC**, a U.S. real estate business-solutions company.

**Stack:** React 18 + TypeScript + Vite · Tailwind CSS · React Router · Supabase (Postgres, Auth, Storage, Edge Functions) · Resend · Vercel

---

## Features

### Public website (each page has its own route, title, meta description and Open Graph tags)

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About Us |
| `/services` | All services |
| `/services/virtual-assistant` · `/lead-generation` · `/cold-calling` · `/customer-service` | Service pages (plus `/services/:slug` for services added later in the dashboard) |
| `/packages` | Packages & Pricing (prices hidden unless enabled per package) |
| `/how-it-works` | 4-step process |
| `/why-mfb` | Why M.F.B |
| `/faq` | FAQ accordion (+ FAQPage structured data) |
| `/contact` | Contact (details come from the dashboard) |
| `/book-a-call` | Booking form |
| `/privacy-policy` | Privacy Policy (editable) |

All website copy, services, packages, steps, features, FAQs, images, navigation labels, contact details, social links, SEO and the privacy policy are stored in Supabase and editable from `/admin`. Changes go live without redeploying.

### Admin dashboard (`/admin`, sign-in at `/admin/login`)
- Supabase Auth email + password, no public sign-up, protected routes. Only profiles with `role = 'admin'` get in, and RLS enforces the same rule in the database.
- **Overview:** totals by status, leads per day (30 days), pipeline and service breakdown, recent leads, recent activity.
- **Leads:** search (name, email, company), filters (status, service, date range, unread, important), newest/oldest sort, pagination, CSV export, live "new lead" badge.
- **Lead details:** all submitted data, status changes, important flag, edit, delete, internal notes, follow-up log with a next follow-up date, activity timeline, email delivery status with retry.
- **CMS:** Hero & Page Copy, Services, Packages (features, badges, optional pricing), How It Works, Why Choose Us, FAQs (all with add, edit, delete, reorder and show/hide), **Promotional Campaigns**, Website Settings (brand, logo upload, contact, navigation, social, SEO, notifications, admin users) and the Privacy Policy.

### Promotional campaigns (Admin → Promotional Campaigns)
Seasonal offers such as **Limited-Time Year-End Offers** (seeded, ends December 31, 2026 at 11:59 PM ET). For each campaign you can:
- switch it on or off, and optionally schedule a start date;
- edit the headline, description, occasions, expiration message, fine print, button text and button link;
- set the end date and time (U.S. Eastern) and show or hide the countdown;
- choose where it appears: a site-wide announcement bar (visitors can dismiss it for the visit), the Home page section, the Packages page banner and package badges, the Services page banner, a note on selected service pages, and a note on Book a Call;
- pick which packages get the badge, and which services the offer covers;
- hide it automatically after it expires (on by default).

The countdown is always calculated from the stored end date, so it never resets. The campaign disappears the second it expires, even for visitors with the page open, and the database stops returning expired campaigns (enforced by RLS). Campaigns are **messaging only**: no prices, discounts or package structures change, and the fine print says special rates apply to selected services and packages. Bookings made through the campaign button (`/book-a-call?offer=<campaign-id>`) are tagged with the campaign. The tag appears on the lead page, in the admin email and in the CSV export.

### Booking → email pipeline
1. The browser validates the form and sends it with a one-time `client_submission_id` to the **`submit-lead`** Edge Function.
2. The function **validates everything again on the server**, checks a honeypot, and rate-limits by email (5 per hour).
3. It **saves the lead first**. A resubmit with the same `client_submission_id` returns the original lead, so no duplicate is created.
4. It sends the **admin notification** (branded HTML with every field and an "Open lead in dashboard" link) and, if enabled, a **customer acknowledgement** that clearly says the call is *not yet booked*.
5. Each email is logged in `email_logs`. A unique `(lead_id, kind)` index plus Resend idempotency keys prevent duplicate emails. A failed email never loses the lead: it shows as failed on the lead page, with a **Retry** button.

---

## Project structure

```
src/
  admin/                 Dashboard (separate bundle & layout)
    components/          ui kit, CollectionManager, charts, editors
    hooks/ services/     settings draft, admin data API (leads, CSV, uploads)
    layouts/AdminLayout.tsx
    pages/               Login, Overview, Leads, LeadDetails, ContentManager,
                         ServicesManager, PackagesManager, ProcessManager,
                         WhyChooseUsManager, FAQManager, Settings, PrivacyPolicyManager
  components/
    common/              Button, Logo, Seo, Icon, Reveal, Toast, States, SectionHeading
    layout/              Header, Footer, PublicLayout, PageHero
    services/ packages/ sections/ forms/
  content/defaults.ts    Fallback copy (mirror of the seed), used only if the DB is unreachable
  hooks/                 useSiteContent (CMS data + cache), useAuth
  lib/ services/ types/ styles/
  pages/                 One file per public page
supabase/
  migrations/            schema · RLS & storage · seed content · promotions
  functions/             submit-lead · retry-lead-email · _shared (email templates, CORS)
  config.toml
scripts/generate-sitemap.mjs
vercel.json              SPA rewrites + security headers
```

---

## Setup

### 1. Install
```bash
npm install
cp .env.example .env.local   # then fill in the values below
```

### 2. Supabase project
1. Create a project at supabase.com.
2. Apply the migrations in order: `20261122000001_schema.sql`, `…02_rls_and_storage.sql`, `…03_seed_content.sql`, `…04_promotions.sql`, `…05_harden_functions.sql`, `…06_api_grants.sql`. Use either
   - `npx supabase link --project-ref <ref>` then `npx supabase db push`, or
   - paste each file into **SQL Editor** and run it.
3. **Authentication → Sign In / Providers → Email:** turn **off** "Allow new users to sign up".
4. **Create your admin account:** go to **Authentication → Users → Add user** and enter an email and password. Then grant admin access in the **SQL Editor**:
   ```sql
   update public.profiles set role = 'admin', full_name = 'Your Name'
   where email = 'you@your-domain.com';
   ```
   After that, more admins can be added in **Website Settings → Admin users**.

### 3. Email (Resend)
1. Create a Resend account, verify your sending domain, and create an API key.
2. Set the Edge Function secrets:
   ```bash
   cp supabase/functions/.env.example supabase/functions/.env   # fill in
   npx supabase secrets set --env-file supabase/functions/.env
   ```
3. Deploy the functions:
   ```bash
   npx supabase functions deploy submit-lead --no-verify-jwt
   npx supabase functions deploy retry-lead-email --no-verify-jwt
   ```
   (`retry-lead-email` checks the caller's admin session itself.)
4. In the dashboard, open **Website Settings → Notifications** and set the email that should receive new leads.

### 4. Run locally
```bash
npm run dev        # http://localhost:5173
npm run build      # type-check + production build + sitemap
```

### 5. Deploy to Vercel
Import the repo, framework **Vite**, and add the frontend env vars. `vercel.json` rewrites every route to `index.html`, so deep links and page refreshes work.

---

## Environment variables

| Where | Variable | Purpose |
|---|---|---|
| Frontend (Vercel / `.env.local`) | `VITE_SUPABASE_URL` | Supabase project URL |
| | `VITE_SUPABASE_ANON_KEY` | Public anon/publishable key (safe in the browser; RLS protects the data) |
| | `VITE_SITE_URL` | Canonical site URL (canonical/OG tags, sitemap) |
| Edge Function secrets | `RESEND_API_KEY` | Resend API key, **server only** |
| | `RESEND_FROM_EMAIL` | e.g. `M.F.B LLC <notifications@your-domain.com>` (verified domain) |
| | `ADMIN_NOTIFICATION_EMAIL` | Fallback recipient if none is set in the dashboard |
| | `SITE_URL` | Builds the "Open lead in dashboard" link |
| | `ALLOWED_ORIGINS` | Comma-separated CORS origins |
| Auto-provided | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Injected by Supabase into functions. **Never** put the service-role key in the frontend |

---

## Database & security

Tables: `promotions`, `profiles`, `site_settings`, `notification_settings` (private), `services`, `packages`, `package_features`, `process_steps`, `why_choose_us`, `faqs`, `leads`, `lead_notes`, `lead_activity`, `email_logs`, `privacy_policy`. All tables have foreign keys, check constraints, indexes and `updated_at` triggers.

- RLS is enabled on every table. Anonymous visitors can only **read** published content (`is_active = true`).
- Visitors **cannot read, insert, update or delete leads** through the API. Bookings go only through the Edge Function, which validates input and then writes with the service role.
- All lead data, notes, activity, email logs and content writes require `public.is_admin()`.
- Roles live in `profiles.role`. A trigger stops anyone except an admin from changing a role (no self-promotion), and admins can't remove their own admin role. `'editor'` is reserved for a future content-only role (`is_staff()` helper).
- Lead history (status changes, edits, flags, notes) is written by database triggers, so it can't be skipped.
- The `site-assets` storage bucket is public to read, admin-only to write, and limited to images up to 5 MB.
- CSV export neutralizes spreadsheet formula injection.

## Content notes
- All copy comes from the official content supplied by M.F.B LLC. No statistics, testimonials, prices, phone numbers, emails or addresses were invented. Add contact details in **Website Settings → Contact**.
- The Privacy Policy is starter text that describes how the booking form works. **Have it reviewed by legal counsel** before launch.
- Placeholder photos load from Unsplash and are shown in grayscale. Replace them under **Hero & Page Copy → Images**.
- The logo is a text logo. Upload the official logo under **Website Settings → General → Logo** and it replaces the text logo everywhere.
