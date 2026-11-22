// Public booking-form endpoint.
// 1. Validate input server-side.
// 2. Save the lead (idempotent on client_submission_id).
// 3. Send admin notification (+ optional customer confirmation) at most once.
// Email failures never lose the lead: the lead is stored first and the
// failure is logged in email_logs / lead_activity for retry from the dashboard.
import { createClient } from 'npm:@supabase/supabase-js@2.46.1';
import { corsHeaders, json } from '../_shared/cors.ts';
import {
  adminNotificationEmail,
  customerConfirmationEmail,
  dashboardLeadUrl,
  getNotificationConfig,
  sendLeadEmail,
  type LeadRecord,
} from '../_shared/email.ts';

const SERVICES = ['Virtual Assistant', 'Acquisition', 'Enterprise', 'Cold Calling', 'Lead Generation', 'Customer Service', 'Not sure yet'];
const TEAM_SIZES = ['Just me', '2–5', '6–15', '16–50', '50+'];
const TIMES = ['Any time', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];
const ZONES = ['Eastern (ET)', 'Central (CT)', 'Mountain (MT)', 'Pacific (PT)', 'Alaska (AKT)', 'Hawaii (HT)'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Body = Record<string, unknown>;

const str = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string') return null;
  const t = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  return t ? t.slice(0, max) : null;
};
const oneOf = (v: unknown, list: string[]) => (typeof v === 'string' && list.includes(v) ? v : null);

function validate(b: Body) {
  const errors: Record<string, string> = {};
  const full_name = str(b.full_name, 120);
  const email = str(b.email, 254)?.toLowerCase() ?? null;
  const phone = str(b.phone, 40);
  const company = str(b.company, 160);
  const message = str(b.message, 5000);

  if (!full_name || full_name.length < 2) errors.full_name = 'Please enter your full name.';
  if (!email) errors.email = 'Please enter your work email.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
  if (phone && !/^[0-9+().\-\s x]{7,40}$/i.test(phone)) errors.phone = 'Please enter a valid phone number.';
  if (b.consent !== true) errors.consent = 'Please agree to be contacted so we can respond to your request.';
  if (typeof b.client_submission_id !== 'string' || !UUID_RE.test(b.client_submission_id)) errors.form = 'Invalid submission. Please reload the page and try again.';

  const service_interest = b.service_interest ? oneOf(b.service_interest, SERVICES) : null;
  if (b.service_interest && !service_interest) errors.service_interest = 'Please choose a service from the list.';
  const team_size = b.team_size ? oneOf(b.team_size, TEAM_SIZES) : null;
  if (b.team_size && !team_size) errors.team_size = 'Please choose a team size from the list.';
  const preferred_time = b.preferred_time ? oneOf(b.preferred_time, TIMES) : null;
  if (b.preferred_time && !preferred_time) errors.preferred_time = 'Please choose a time from the list.';
  const time_zone = b.time_zone ? oneOf(b.time_zone, ZONES) : null;
  if (b.time_zone && !time_zone) errors.time_zone = 'Please choose a time zone from the list.';

  let preferred_date: string | null = null;
  if (b.preferred_date) {
    const d = typeof b.preferred_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.preferred_date) ? b.preferred_date : null;
    const parsed = d ? new Date(`${d}T00:00:00Z`) : null;
    const yesterday = Date.now() - 36 * 3600 * 1000; // tolerate time-zone differences
    const max = Date.now() + 366 * 24 * 3600 * 1000;
    if (!parsed || isNaN(parsed.getTime())) errors.preferred_date = 'Please choose a valid date.';
    else if (parsed.getTime() < yesterday) errors.preferred_date = 'Please choose a date in the future.';
    else if (parsed.getTime() > max) errors.preferred_date = 'Please choose a date within the next year.';
    else preferred_date = d;
  }

  return {
    errors,
    value: {
      client_submission_id: b.client_submission_id as string,
      full_name: full_name!, email: email!, phone, company, service_interest, team_size,
      preferred_date, preferred_time, time_zone, message,
      consent: true,
      page_url: str(b.page_url, 500),
      // Optional campaign slug (e.g. year-end-offers); anything malformed is dropped.
      campaign: typeof b.campaign === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.campaign) && b.campaign.length <= 60 ? b.campaign : null,
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'Method not allowed' }, 405);

  let body: Body;
  try {
    body = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
  } catch {
    return json(req, { error: 'Invalid request body.' }, 400);
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json(req, { ok: true });
  }

  const { errors, value } = validate(body);
  if (Object.keys(errors).length) return json(req, { error: 'Please correct the highlighted fields.', fields: errors }, 422);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Simple abuse protection: max 5 requests per email per hour.
  const { count } = await admin
    .from('leads')
    .select('id', { count: 'exact', head: true })
    .eq('email', value.email) // stored lower-cased
    .gte('created_at', new Date(Date.now() - 3600 * 1000).toISOString());
  if ((count ?? 0) >= 5) {
    return json(req, { error: 'We have already received several requests from this email. Our team will be in touch shortly.' }, 429);
  }

  const columns = 'id, full_name, email, phone, company, service_interest, team_size, preferred_date, preferred_time, time_zone, message, campaign, created_at';
  let lead: LeadRecord | null = null;
  let duplicate = false;

  const ins = await admin
    .from('leads')
    .insert({ ...value, user_agent: req.headers.get('user-agent')?.slice(0, 400) ?? null })
    .select(columns)
    .single();

  if (ins.error) {
    if (ins.error.code === '23505') {
      // Same form submitted twice — return the original lead.
      const existing = await admin.from('leads').select(columns).eq('client_submission_id', value.client_submission_id).single();
      if (existing.error) return json(req, { error: 'Something went wrong. Please try again.' }, 500);
      lead = existing.data as LeadRecord;
      duplicate = true;
    } else {
      console.error('lead insert failed', ins.error);
      return json(req, { error: 'We could not save your request. Please try again in a moment.' }, 500);
    }
  } else {
    lead = ins.data as LeadRecord;
  }

  // Emails (each kind sent at most once per lead).
  const result: Record<string, string> = {};
  try {
    const cfg = await getNotificationConfig(admin);
    if (cfg.adminEmail) {
      const tpl = adminNotificationEmail(lead, cfg.company, dashboardLeadUrl(lead.id));
      result.admin = await sendLeadEmail(admin, {
        leadId: lead.id, kind: 'admin_notification', to: cfg.adminEmail, replyTo: lead.email, ...tpl,
      });
    } else {
      console.warn('No admin notification email configured');
      result.admin = 'skipped';
    }
    if (cfg.sendCustomerConfirmation) {
      const tpl = customerConfirmationEmail(lead, cfg.company);
      result.customer = await sendLeadEmail(admin, {
        leadId: lead.id, kind: 'customer_confirmation', to: lead.email, replyTo: cfg.replyTo, ...tpl,
      });
    }
  } catch (e) {
    console.error('email step failed', e);
  }

  return json(req, { ok: true, lead_id: lead.id, duplicate, email: result }, duplicate ? 200 : 201);
});
