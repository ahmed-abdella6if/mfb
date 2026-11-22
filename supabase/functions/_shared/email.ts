// Email templates + Resend delivery with logging and de-duplication.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2.46.1';

export interface LeadRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  team_size: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  time_zone: string | null;
  message: string | null;
  campaign?: string | null;
  created_at: string;
}

type Kind = 'admin_notification' | 'customer_confirmation';

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const dash = (v: string | null | undefined) => (v && String(v).trim() ? esc(v) : '<span style="color:#777777">—</span>');

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    timeZone: 'America/New_York',
    dateStyle: 'full',
    timeStyle: 'short',
  }) + ' ET';
}

function formatDate(d: string | null) {
  if (!d) return null;
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'long' });
}

function shell(company: string, title: string, inner: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#F3F3F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#171717">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F3F3F3;padding:32px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#FFFFFF;border:1px solid #e5e5e5">
<tr><td style="background:#0A0A0A;padding:26px 32px">
  <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;letter-spacing:.5px;color:#FFFFFF">${esc(company)}</div>
  <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#a3a3a3;margin-top:4px">Business Solution</div>
</td></tr>
<tr><td style="padding:32px">${inner}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #eeeeee;font-size:12px;color:#777777">${esc(company)} · Real estate business solutions</td></tr>
</table></td></tr></table></body></html>`;
}

export function adminNotificationEmail(lead: LeadRecord, company: string, dashboardUrl: string) {
  const rows: [string, string][] = [
    ['Full name', dash(lead.full_name)],
    ['Work email', `<a href="mailto:${esc(lead.email)}" style="color:#0A0A0A">${esc(lead.email)}</a>`],
    ['Phone', lead.phone ? `<a href="tel:${esc(lead.phone)}" style="color:#0A0A0A">${esc(lead.phone)}</a>` : dash(null)],
    ['Company', dash(lead.company)],
    ['Service interested in', dash(lead.service_interest)],
    ['Team size', dash(lead.team_size)],
    ['Preferred date', dash(formatDate(lead.preferred_date))],
    ['Preferred time', dash(lead.preferred_time)],
    ['Time zone', dash(lead.time_zone)],
    ['Submitted', esc(formatDateTime(lead.created_at))],
    ...(lead.campaign ? ([['Campaign', esc(lead.campaign)]] as [string, string][]) : []),
  ];
  const table = rows
    .map(
      ([k, v]) => `<tr>
  <td style="padding:10px 0;border-bottom:1px solid #F3F3F3;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#777777;width:42%;vertical-align:top">${k}</td>
  <td style="padding:10px 0;border-bottom:1px solid #F3F3F3;font-size:15px;color:#171717">${v}</td></tr>`,
    )
    .join('');
  const message = lead.message
    ? `<div style="margin-top:24px"><div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#777777;margin-bottom:8px">What they need help with</div>
       <div style="background:#F3F3F3;padding:16px 18px;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(lead.message)}</div></div>`
    : '';
  const inner = `
  <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#777777">New booking request</div>
  <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;margin:8px 0 6px;color:#0A0A0A">${esc(lead.full_name)} requested a call</h1>
  <p style="margin:0 0 22px;font-size:15px;color:#333333;line-height:1.6">A new consultation request was submitted on the website. The meeting is <strong>not confirmed</strong> until you reply to the prospect.</p>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${table}</table>
  ${message}
  <div style="margin-top:30px"><a href="${esc(dashboardUrl)}" style="display:inline-block;background:#0A0A0A;color:#FFFFFF;text-decoration:none;padding:14px 26px;font-size:14px;font-weight:600;letter-spacing:.3px">Open lead in dashboard →</a></div>`;
  return {
    subject: `New booking request: ${lead.full_name}${lead.company ? ` (${lead.company})` : ''}`,
    html: shell(company, 'New booking request', inner),
  };
}

export function customerConfirmationEmail(lead: LeadRecord, company: string) {
  const firstName = lead.full_name.split(/\s+/)[0];
  const inner = `
  <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;margin:0 0 14px;color:#0A0A0A">Thanks, ${esc(firstName)} — we've received your request</h1>
  <p style="margin:0 0 14px;font-size:15px;color:#333333;line-height:1.7">This is a quick note to let you know your request for a free 15-minute consultation with ${esc(company)} has reached our team.</p>
  <p style="margin:0 0 14px;font-size:15px;color:#333333;line-height:1.7"><strong>Your call is not booked yet.</strong> We'll review your details and email you to confirm a meeting time, usually within one business day.</p>
  <p style="margin:0 0 0;font-size:15px;color:#333333;line-height:1.7">If anything changes in the meantime, simply reply to this email.</p>`;
  return {
    subject: `We've received your request — ${company}`,
    html: shell(company, 'Request received', inner),
  };
}

/**
 * Sends one email of `kind` for a lead, at most once.
 * A row in email_logs (unique on lead_id + kind) acts as the lock; a failed
 * attempt can be retried with `retry = true`.
 */
export async function sendLeadEmail(
  admin: SupabaseClient,
  opts: { leadId: string; kind: Kind; to: string; subject: string; html: string; replyTo?: string; retry?: boolean },
): Promise<'sent' | 'failed' | 'skipped' | 'duplicate'> {
  const apiKey = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('RESEND_FROM_EMAIL');

  let logId: string;
  if (opts.retry) {
    const { data, error } = await admin
      .from('email_logs')
      .select('id, status, attempts')
      .eq('lead_id', opts.leadId)
      .eq('kind', opts.kind)
      .maybeSingle();
    if (error) throw error;
    if (data?.status === 'sent') return 'duplicate';
    if (data) {
      logId = data.id;
      await admin.from('email_logs').update({ status: 'pending', recipient: opts.to, error: null }).eq('id', logId);
    } else {
      const ins = await admin
        .from('email_logs')
        .insert({ lead_id: opts.leadId, kind: opts.kind, recipient: opts.to })
        .select('id')
        .single();
      if (ins.error) throw ins.error;
      logId = ins.data.id;
    }
  } else {
    const ins = await admin
      .from('email_logs')
      .insert({ lead_id: opts.leadId, kind: opts.kind, recipient: opts.to })
      .select('id')
      .single();
    if (ins.error) {
      if (ins.error.code === '23505') return 'duplicate'; // already sent / in flight
      throw ins.error;
    }
    logId = ins.data.id;
  }

  if (!apiKey || !from) {
    await admin
      .from('email_logs')
      .update({ status: 'failed', error: 'RESEND_API_KEY or RESEND_FROM_EMAIL is not configured', attempts: 1 })
      .eq('id', logId);
    await admin.from('lead_activity').insert({
      lead_id: opts.leadId, type: 'email_failed', summary: `${label(opts.kind)} not sent: email provider not configured`,
    });
    return 'failed';
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        // Resend de-duplicates requests with the same key for 24h.
        'Idempotency-Key': `${opts.leadId}-${opts.kind}${opts.retry ? `-retry-${Date.now()}` : ''}`,
      },
      body: JSON.stringify({
        from,
        to: [opts.to],
        subject: opts.subject,
        html: opts.html,
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
      }),
    });
    const body = await res.json().catch(() => ({}));
    const { data: current } = await admin.from('email_logs').select('attempts').eq('id', logId).single();
    const attempts = (current?.attempts ?? 0) + 1;

    if (!res.ok) {
      const msg = (body as { message?: string }).message ?? `HTTP ${res.status}`;
      await admin.from('email_logs').update({ status: 'failed', error: msg.slice(0, 500), attempts }).eq('id', logId);
      await admin.from('lead_activity').insert({
        lead_id: opts.leadId, type: 'email_failed', summary: `${label(opts.kind)} failed: ${msg.slice(0, 120)}`,
      });
      return 'failed';
    }

    await admin
      .from('email_logs')
      .update({ status: 'sent', provider_message_id: (body as { id?: string }).id ?? null, attempts, error: null })
      .eq('id', logId);
    await admin.from('lead_activity').insert({
      lead_id: opts.leadId, type: 'email_sent', summary: `${label(opts.kind)} sent to ${opts.to}`,
    });
    return 'sent';
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await admin.from('email_logs').update({ status: 'failed', error: msg.slice(0, 500) }).eq('id', logId);
    await admin.from('lead_activity').insert({
      lead_id: opts.leadId, type: 'email_failed', summary: `${label(opts.kind)} failed: ${msg.slice(0, 120)}`,
    });
    return 'failed';
  }
}

const label = (k: Kind) => (k === 'admin_notification' ? 'Admin notification' : 'Customer confirmation');

export async function getNotificationConfig(admin: SupabaseClient) {
  const [{ data: ns }, { data: site }] = await Promise.all([
    admin.from('notification_settings').select('admin_notification_email, send_customer_confirmation').eq('id', 1).maybeSingle(),
    admin.from('site_settings').select('company_name, contact_email').eq('id', 1).maybeSingle(),
  ]);
  return {
    adminEmail: ns?.admin_notification_email || Deno.env.get('ADMIN_NOTIFICATION_EMAIL') || site?.contact_email || null,
    sendCustomerConfirmation: ns?.send_customer_confirmation ?? true,
    company: site?.company_name || 'M.F.B LLC',
    replyTo: site?.contact_email || undefined,
  };
}

export function dashboardLeadUrl(leadId: string) {
  const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '');
  return `${site}/admin/leads/${leadId}`;
}
