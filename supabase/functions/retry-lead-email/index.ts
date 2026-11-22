// Admin-only: re-send a failed notification / confirmation email for a lead.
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'Method not allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return json(req, { error: 'Unauthorized' }, 401);

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Verify the caller is a signed-in admin.
  const { data: userData, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userData.user) return json(req, { error: 'Unauthorized' }, 401);
  const { data: profile } = await admin.from('profiles').select('role').eq('id', userData.user.id).maybeSingle();
  if (profile?.role !== 'admin') return json(req, { error: 'Forbidden' }, 403);

  let body: { lead_id?: string; kind?: string };
  try {
    body = await req.json();
  } catch {
    return json(req, { error: 'Invalid request body.' }, 400);
  }
  const kind = body.kind === 'customer_confirmation' ? 'customer_confirmation' : 'admin_notification';
  if (!body.lead_id) return json(req, { error: 'lead_id is required' }, 400);

  const { data: lead, error } = await admin
    .from('leads')
    .select('id, full_name, email, phone, company, service_interest, team_size, preferred_date, preferred_time, time_zone, message, campaign, created_at')
    .eq('id', body.lead_id)
    .maybeSingle();
  if (error || !lead) return json(req, { error: 'Lead not found' }, 404);

  const cfg = await getNotificationConfig(admin);
  let status: string;
  if (kind === 'admin_notification') {
    if (!cfg.adminEmail) return json(req, { error: 'No admin notification email is configured in Website Settings.' }, 400);
    const tpl = adminNotificationEmail(lead as LeadRecord, cfg.company, dashboardLeadUrl(lead.id));
    status = await sendLeadEmail(admin, { leadId: lead.id, kind, to: cfg.adminEmail, replyTo: lead.email, retry: true, ...tpl });
  } else {
    const tpl = customerConfirmationEmail(lead as LeadRecord, cfg.company);
    status = await sendLeadEmail(admin, { leadId: lead.id, kind, to: lead.email, replyTo: cfg.replyTo, retry: true, ...tpl });
  }
  return json(req, { ok: status === 'sent' || status === 'duplicate', status });
});
