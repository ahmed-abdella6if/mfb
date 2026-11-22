import { functionsUrl, supabase, supabaseAnonKey } from '../../lib/supabase';
import type { EmailLog, Lead, LeadActivity, LeadNote, LeadStats, LeadStatus } from '../../types/lead';

/* ------------------------------------------------------------------ Leads */
export interface LeadFilters {
  search?: string;
  status?: LeadStatus | '';
  service?: string;
  from?: string; // YYYY-MM-DD
  to?: string;
  important?: boolean;
  unread?: boolean;
  sort?: 'newest' | 'oldest';
}

/** Escapes characters that have meaning inside a PostgREST `or=(...)` ilike filter. */
function safeTerm(v: string) {
  return v.replace(/[%_\\]/g, (c) => `\\${c}`).replace(/[(),."']/g, ' ').trim();
}

function applyFilters<T>(q: T, f: LeadFilters): T {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = q as any;
  if (f.search?.trim()) {
    const t = safeTerm(f.search);
    if (t) query = query.or(`full_name.ilike.%${t}%,email.ilike.%${t}%,company.ilike.%${t}%`);
  }
  if (f.status) query = query.eq('status', f.status);
  if (f.service) query = f.service === '__none' ? query.is('service_interest', null) : query.eq('service_interest', f.service);
  if (f.from) query = query.gte('created_at', new Date(`${f.from}T00:00:00`).toISOString());
  if (f.to) {
    const end = new Date(`${f.to}T00:00:00`);
    end.setDate(end.getDate() + 1);
    query = query.lt('created_at', end.toISOString());
  }
  if (f.important) query = query.eq('is_important', true);
  if (f.unread) query = query.eq('is_read', false);
  return query as T;
}

export async function listLeads(f: LeadFilters, page: number, pageSize: number) {
  let q = supabase.from('leads').select('*', { count: 'exact' });
  q = applyFilters(q, f);
  q = q.order('created_at', { ascending: f.sort === 'oldest' }).range(page * pageSize, page * pageSize + pageSize - 1);
  const { data, error, count } = await q;
  if (error) throw error;
  return { rows: (data ?? []) as Lead[], count: count ?? 0 };
}

export async function fetchAllLeads(f: LeadFilters) {
  const out: Lead[] = [];
  const size = 1000;
  for (let page = 0; page < 50; page++) {
    let q = supabase.from('leads').select('*');
    q = applyFilters(q, f);
    q = q.order('created_at', { ascending: f.sort === 'oldest' }).range(page * size, page * size + size - 1);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...((data ?? []) as Lead[]));
    if (!data || data.length < size) break;
  }
  return out;
}

export async function getLead(id: string) {
  const { data, error } = await supabase.from('leads').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Lead | null;
}

export async function updateLead(id: string, patch: Partial<Lead>) {
  const { data, error } = await supabase.from('leads').update(patch).eq('id', id).select('*').single();
  if (error) throw error;
  return data as Lead;
}

export async function deleteLead(id: string) {
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw error;
}

export async function listNotes(leadId: string) {
  const { data, error } = await supabase
    .from('lead_notes')
    .select('*, author:profiles(email, full_name)')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as LeadNote[];
}

export async function addNote(leadId: string, body: string) {
  const { error } = await supabase.from('lead_notes').insert({ lead_id: leadId, body });
  if (error) throw error;
}

export async function deleteNote(id: string) {
  const { error } = await supabase.from('lead_notes').delete().eq('id', id);
  if (error) throw error;
}

export async function listActivity(leadId: string) {
  const { data, error } = await supabase
    .from('lead_activity')
    .select('*, actor:profiles(email, full_name)')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as LeadActivity[];
}

export async function logFollowUp(leadId: string, method: string, summary: string) {
  const { error } = await supabase
    .from('lead_activity')
    .insert({ lead_id: leadId, type: 'follow_up', summary: `${method}: ${summary}`.slice(0, 500), details: { method } });
  if (error) throw error;
}

export async function listEmailLogs(leadId: string) {
  const { data, error } = await supabase.from('email_logs').select('*').eq('lead_id', leadId).order('created_at');
  if (error) throw error;
  return (data ?? []) as EmailLog[];
}

export async function retryEmail(leadId: string, kind: EmailLog['kind']) {
  const { data: s } = await supabase.auth.getSession();
  const res = await fetch(`${functionsUrl}/retry-lead-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${s.session?.access_token ?? ''}`,
    },
    body: JSON.stringify({ lead_id: leadId, kind }),
  });
  const body = (await res.json().catch(() => ({}))) as { ok?: boolean; status?: string; error?: string };
  if (!res.ok || !body.ok) throw new Error(body.error ?? `Email could not be sent (${body.status ?? res.status}). Check the email log for details.`);
}

export async function getStats() {
  const { data, error } = await supabase.rpc('lead_stats');
  if (error) throw error;
  return data as LeadStats;
}

export async function recentActivity(limit = 12) {
  const { data, error } = await supabase
    .from('lead_activity')
    .select('*, actor:profiles(email, full_name), lead:leads(full_name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as LeadActivity[];
}

export async function unreadCount() {
  const { count, error } = await supabase.from('leads').select('id', { count: 'exact', head: true }).eq('is_read', false);
  if (error) throw error;
  return count ?? 0;
}

/* ------------------------------------------------------------------ CSV */
const CSV_COLUMNS: [keyof Lead, string][] = [
  ['full_name', 'Full Name'], ['email', 'Email'], ['phone', 'Phone'], ['company', 'Company'],
  ['service_interest', 'Interested Service'], ['team_size', 'Team Size'], ['preferred_date', 'Preferred Date'],
  ['preferred_time', 'Preferred Time'], ['time_zone', 'Time Zone'], ['message', 'Message'],
  ['campaign', 'Campaign'], ['status', 'Status'], ['is_important', 'Important'], ['created_at', 'Submission Date'], ['id', 'Lead ID'],
];

export function leadsToCsv(rows: Lead[]) {
  const esc = (v: unknown) => {
    let s = v === null || v === undefined ? '' : String(v);
    // Neutralise spreadsheet formula injection.
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = CSV_COLUMNS.map(([, h]) => h).join(',');
  const lines = rows.map((r) => CSV_COLUMNS.map(([k]) => esc(r[k])).join(','));
  return '﻿' + [header, ...lines].join('\r\n');
}

export function downloadFile(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ Storage */
export async function uploadAsset(file: File, folder = 'uploads') {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5 MB or smaller.');
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('site-assets').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from('site-assets').getPublicUrl(path).data.publicUrl;
}
