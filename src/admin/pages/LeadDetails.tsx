import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, CalendarClock, Mail, MessageSquarePlus, Pencil, Phone, RefreshCw, Star, Trash2,
} from 'lucide-react';
import {
  Badge, Btn, Card, ConfirmDialog, EmptyState, ErrorBox, IconBtn, Modal, PageHeader, Select, Skeleton, StatusBadge, TextArea, TextInput,
} from '../components/ui';
import {
  addNote, deleteLead, deleteNote, getLead, listActivity, listEmailLogs, listNotes, logFollowUp, retryEmail, updateLead,
} from '../services/adminApi';
import {
  LEAD_STATUSES, SERVICE_OPTIONS, TEAM_SIZE_OPTIONS, TIME_OPTIONS, TIME_ZONE_OPTIONS,
  type EmailLog, type Lead, type LeadActivity, type LeadNote, type LeadStatus,
} from '../../types/lead';
import { EMAIL_RE, errorMessage, formatDate, formatDateTime, timeAgo } from '../../lib/utils';
import { useToast } from '../../components/common/Toast';

const notifyLeadsChanged = () => window.dispatchEvent(new Event('mfb:leads-changed'));

export default function LeadDetails() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [lead, setLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState<LeadNote[]>([]);
  const [activity, setActivity] = useState<LeadActivity[]>([]);
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const refreshSide = useCallback(async () => {
    const [n, a, e] = await Promise.all([listNotes(id), listActivity(id), listEmailLogs(id)]);
    setNotes(n);
    setActivity(a);
    setEmails(e);
  }, [id]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let l = await getLead(id);
      if (!l) {
        setNotFound(true);
        return;
      }
      if (!l.is_read) {
        l = await updateLead(id, { is_read: true });
        notifyLeadsChanged();
      }
      setLead(l);
      await refreshSide();
    } catch (e) {
      setError(errorMessage(e, 'Could not load this lead.'));
    } finally {
      setLoading(false);
    }
  }, [id, refreshSide]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patch(p: Partial<Lead>, success?: string) {
    if (!lead) return;
    try {
      const updated = await updateLead(lead.id, p);
      setLead(updated);
      if (success) toast.success(success);
      notifyLeadsChanged();
      void refreshSide();
    } catch (e) {
      toast.error(errorMessage(e, 'Could not save changes.'));
      throw e;
    }
  }

  async function changeStatus(status: LeadStatus) {
    setSavingStatus(true);
    try {
      await patch({ status }, `Status updated to ${LEAD_STATUSES.find((s) => s.value === status)?.label}.`);
    } catch {
      /* toast shown */
    } finally {
      setSavingStatus(false);
    }
  }

  async function remove() {
    if (!lead) return;
    setDeleting(true);
    try {
      await deleteLead(lead.id);
      toast.success('Lead deleted.');
      notifyLeadsChanged();
      navigate('/admin/leads', { replace: true });
    } catch (e) {
      toast.error(errorMessage(e, 'Could not delete the lead.'));
      setDeleting(false);
    }
  }

  if (notFound) {
    return (
      <Card>
        <EmptyState
          title="Lead not found"
          description="It may have been deleted."
          action={
            <Link to="/admin/leads" className="text-sm font-medium text-ink underline">
              Back to leads
            </Link>
          }
        />
      </Card>
    );
  }

  if (error) return <ErrorBox message={error} onRetry={load} />;

  if (loading || !lead) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 xl:grid-cols-3">
          <Skeleton className="h-96 xl:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  const info: [string, ReactNode][] = [
    ['Full Name', lead.full_name],
    ['Work Email', <a key="e" href={`mailto:${lead.email}`} className="text-ink underline-offset-2 hover:underline">{lead.email}</a>],
    ['Phone', lead.phone ? <a key="p" href={`tel:${lead.phone}`} className="text-ink underline-offset-2 hover:underline">{lead.phone}</a> : '—'],
    ['Company', lead.company || '—'],
    ['Service Interested In', lead.service_interest || '—'],
    ['Team Size', lead.team_size || '—'],
    ['Preferred Date', formatDate(lead.preferred_date, { dateStyle: 'full' })],
    ['Preferred Time', lead.preferred_time || '—'],
    ['Time Zone', lead.time_zone || '—'],
    ['Submitted', formatDateTime(lead.created_at)],
    ['Consent', lead.consent ? `Agreed ${formatDateTime(lead.consent_at)}` : 'No'],
    ['Campaign', lead.campaign ? <Badge key="c" tone="dark">{lead.campaign}</Badge> : '—'],
    ['Source', lead.page_url ? `${lead.source} · ${lead.page_url}` : lead.source],
  ];

  return (
    <>
      <Link to="/admin/leads" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-steel hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> All leads
      </Link>
      <PageHeader
        title={lead.full_name}
        description={[lead.company, lead.service_interest].filter(Boolean).join(' · ') || lead.email}
        actions={
          <>
            <Btn
              variant={lead.is_important ? 'primary' : 'secondary'}
              icon={<Star className={lead.is_important ? 'h-4 w-4 fill-white' : 'h-4 w-4'} />}
              onClick={() => patch({ is_important: !lead.is_important }, lead.is_important ? 'Removed important flag.' : 'Marked as important.').catch(() => {})}
            >
              {lead.is_important ? 'Important' : 'Mark important'}
            </Btn>
            <Btn variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={() => setEditing(true)}>
              Edit
            </Btn>
            <Btn variant="secondary" icon={<Trash2 className="h-4 w-4" />} onClick={() => setConfirmDelete(true)} className="hover:border-red-700/40 hover:text-red-700">
              Delete
            </Btn>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Status bar */}
          <Card>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="text-[13px] text-steel">Status</span>
                <StatusBadge status={lead.status} />
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Change status">
                {LEAD_STATUSES.map((s) => (
                  <button
                    key={s.value}
                    disabled={savingStatus || s.value === lead.status}
                    onClick={() => changeStatus(s.value)}
                    className={
                      s.value === lead.status
                        ? 'rounded-md bg-ink px-2.5 py-1.5 text-[12.5px] font-medium text-white'
                        : 'rounded-md border border-black/15 px-2.5 py-1.5 text-[12.5px] font-medium text-graphite transition hover:border-ink hover:text-ink disabled:opacity-50'
                    }
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-black/10 pt-4">
              <a href={`mailto:${lead.email}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-black/15 px-3 text-[13px] font-medium text-ink hover:bg-mist">
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-black/15 px-3 text-[13px] font-medium text-ink hover:bg-mist">
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              )}
              {lead.next_follow_up_at && (
                <Badge tone="outline" className="h-8 px-3 text-[12.5px]">
                  <CalendarClock className="h-3.5 w-3.5" /> Next follow-up {formatDateTime(lead.next_follow_up_at)}
                </Badge>
              )}
            </div>
          </Card>

          <Card title="Submitted information">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {info.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[12px] font-medium uppercase tracking-wide text-steel">{k}</dt>
                  <dd className="mt-1 break-words text-sm text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 border-t border-black/10 pt-5">
              <p className="text-[12px] font-medium uppercase tracking-wide text-steel">What they need help with</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">{lead.message || '—'}</p>
            </div>
          </Card>

          <NotesCard leadId={lead.id} notes={notes} onChange={refreshSide} />
        </div>

        <div className="space-y-6">
          <FollowUpCard lead={lead} onSaved={async (next) => { if (next !== undefined) await patch({ next_follow_up_at: next }); else void refreshSide(); }} />
          <EmailCard leadId={lead.id} emails={emails} onChange={refreshSide} />
          <Card title="Activity" bodyClassName="p-0">
            {activity.length === 0 ? (
              <p className="px-5 py-6 text-sm text-steel">No activity yet.</p>
            ) : (
              <ol className="relative max-h-[480px] overflow-y-auto px-5 py-4">
                {activity.map((a) => (
                  <li key={a.id} className="relative border-l border-black/10 pb-4 pl-5 last:pb-0">
                    <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-ink ring-4 ring-white" aria-hidden="true" />
                    <p className="text-[13px] leading-snug text-charcoal">{a.summary}</p>
                    <p className="mt-0.5 text-[11.5px] text-steel" title={formatDateTime(a.created_at)}>
                      {timeAgo(a.created_at)}
                      {a.actor ? ` · ${a.actor.full_name || a.actor.email}` : ''}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>

      <EditLeadModal open={editing} lead={lead} onClose={() => setEditing(false)} onSave={async (p) => { await patch(p, 'Lead updated.'); setEditing(false); }} />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this lead?"
        message={<>This permanently deletes <strong>{lead.full_name}</strong>, including all notes and activity. This cannot be undone.</>}
        confirmLabel="Delete lead"
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}

/* ------------------------------------------------------------------ Notes */
function NotesCard({ leadId, notes, onChange }: { leadId: string; notes: LeadNote[]; onChange: () => Promise<void> }) {
  const toast = useToast();
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<LeadNote | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSaving(true);
    try {
      await addNote(leadId, body.trim());
      setBody('');
      await onChange();
      toast.success('Note added.');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not add the note.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Internal notes" description="Only visible to your team.">
      <form onSubmit={submit} className="space-y-2">
        <label htmlFor="note" className="sr-only">
          New note
        </label>
        <textarea
          id="note"
          rows={3}
          className="adm-input resize-y"
          placeholder="Add a note about this lead…"
          value={body}
          maxLength={5000}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void submit(e);
          }}
        />
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-steel">Ctrl + Enter to save</span>
          <Btn type="submit" size="sm" loading={saving} disabled={!body.trim()} icon={<MessageSquarePlus className="h-3.5 w-3.5" />}>
            Add note
          </Btn>
        </div>
      </form>
      {notes.length > 0 && (
        <ul className="mt-5 divide-y divide-black/[0.06] border-t border-black/10">
          {notes.map((n) => (
            <li key={n.id} className="group flex gap-3 py-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist text-[11px] font-semibold uppercase">
                {(n.author?.full_name || n.author?.email || '?').slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-steel">
                  <span className="font-medium text-ink">{n.author?.full_name || n.author?.email || 'Admin'}</span> · {formatDateTime(n.created_at)}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-charcoal">{n.body}</p>
              </div>
              <IconBtn label="Delete note" onClick={() => setToDelete(n)} className="opacity-0 transition group-hover:opacity-100 focus:opacity-100">
                <Trash2 className="h-3.5 w-3.5" />
              </IconBtn>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={!!toDelete}
        title="Delete note?"
        message="This note will be permanently removed."
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await deleteNote(toDelete.id);
            await onChange();
            toast.success('Note deleted.');
          } catch (e) {
            toast.error(errorMessage(e));
          }
          setToDelete(null);
        }}
      />
    </Card>
  );
}

/* ------------------------------------------------------------------ Follow-ups */
function toLocalInput(iso: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function FollowUpCard({ lead, onSaved }: { lead: Lead; onSaved: (next?: string | null) => Promise<void> }) {
  const toast = useToast();
  const [method, setMethod] = useState('Phone call');
  const [summary, setSummary] = useState('');
  const [next, setNext] = useState(toLocalInput(lead.next_follow_up_at));
  const [saving, setSaving] = useState(false);

  useEffect(() => setNext(toLocalInput(lead.next_follow_up_at)), [lead.next_follow_up_at]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (summary.trim()) await logFollowUp(lead.id, method, summary.trim());
      const nextIso = next ? new Date(next).toISOString() : null;
      const changed = nextIso !== (lead.next_follow_up_at ? new Date(lead.next_follow_up_at).toISOString() : null);
      await onSaved(changed ? nextIso : undefined);
      setSummary('');
      toast.success(summary.trim() ? 'Follow-up logged.' : 'Follow-up date saved.');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save the follow-up.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Follow-up" description="Log calls, emails and meetings.">
      <form onSubmit={submit} className="space-y-3">
        <Select label="Method" value={method} onChange={(e) => setMethod(e.target.value)}>
          {['Phone call', 'Email', 'Text message', 'Voicemail', 'Meeting', 'Other'].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </Select>
        <TextArea label="Outcome" rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="e.g. Left voicemail, will try again Tuesday" maxLength={400} />
        <TextInput label="Next follow-up" type="datetime-local" value={next} onChange={(e) => setNext(e.target.value)} />
        <Btn type="submit" size="sm" loading={saving} disabled={!summary.trim() && next === toLocalInput(lead.next_follow_up_at)} className="w-full">
          Save follow-up
        </Btn>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------------ Email log */
function EmailCard({ leadId, emails, onChange }: { leadId: string; emails: EmailLog[]; onChange: () => Promise<void> }) {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const kinds: { kind: EmailLog['kind']; label: string }[] = [
    { kind: 'admin_notification', label: 'Admin notification' },
    { kind: 'customer_confirmation', label: 'Customer confirmation' },
  ];

  async function resend(kind: EmailLog['kind']) {
    setBusy(kind);
    try {
      await retryEmail(leadId, kind);
      toast.success('Email sent.');
    } catch (e) {
      toast.error(errorMessage(e, 'Email could not be sent.'));
    } finally {
      await onChange();
      setBusy(null);
    }
  }

  return (
    <Card title="Email delivery">
      <ul className="space-y-3">
        {kinds.map(({ kind, label }) => {
          const log = emails.find((e) => e.kind === kind);
          const tone = !log ? 'neutral' : log.status === 'sent' ? 'success' : log.status === 'failed' ? 'danger' : 'warning';
          return (
            <li key={kind} className="rounded-lg border border-black/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-ink">{label}</span>
                <Badge tone={tone}>{log ? log.status : 'not sent'}</Badge>
              </div>
              {log && (
                <p className="mt-1 truncate text-[12px] text-steel">
                  {log.recipient} · {timeAgo(log.updated_at)}
                </p>
              )}
              {log?.error && <p className="mt-1 text-[12px] text-red-700">{log.error}</p>}
              {log?.status !== 'sent' && (
                <Btn size="sm" variant="secondary" className="mt-2" loading={busy === kind} icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => resend(kind)}>
                  {log ? 'Retry' : 'Send now'}
                </Btn>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ------------------------------------------------------------------ Edit modal */
function EditLeadModal({ open, lead, onClose, onSave }: { open: boolean; lead: Lead; onClose: () => void; onSave: (p: Partial<Lead>) => Promise<void> }) {
  const [form, setForm] = useState(lead);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setForm(lead);
      setErr({});
    }
  }, [open, lead]);

  const set = <K extends keyof Lead>(k: K, v: Lead[K]) => setForm((f) => ({ ...f, [k]: v }));
  const nul = (v: string) => (v.trim() ? v.trim() : null);

  async function save() {
    const e: Record<string, string> = {};
    if (form.full_name.trim().length < 2) e.full_name = 'Name is required.';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email.';
    setErr(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await onSave({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: nul(form.phone ?? ''),
        company: nul(form.company ?? ''),
        service_interest: form.service_interest || null,
        team_size: form.team_size || null,
        preferred_date: form.preferred_date || null,
        preferred_time: form.preferred_time || null,
        time_zone: form.time_zone || null,
        message: nul(form.message ?? ''),
      });
    } catch {
      /* toast shown by parent */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit lead"
      size="lg"
      footer={
        <>
          <Btn variant="secondary" onClick={onClose}>
            Cancel
          </Btn>
          <Btn onClick={save} loading={saving}>
            Save changes
          </Btn>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Full Name" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} error={err.full_name} />
        <TextInput label="Work Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={err.email} />
        <TextInput label="Phone" value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} />
        <TextInput label="Company" value={form.company ?? ''} onChange={(e) => set('company', e.target.value)} />
        <Select label="Service Interested In" value={form.service_interest ?? ''} onChange={(e) => set('service_interest', e.target.value)}>
          <option value="">—</option>
          {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </Select>
        <Select label="Team Size" value={form.team_size ?? ''} onChange={(e) => set('team_size', e.target.value)}>
          <option value="">—</option>
          {TEAM_SIZE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </Select>
        <TextInput label="Preferred Date" type="date" value={form.preferred_date ?? ''} onChange={(e) => set('preferred_date', e.target.value)} />
        <Select label="Preferred Time" value={form.preferred_time ?? ''} onChange={(e) => set('preferred_time', e.target.value)}>
          <option value="">—</option>
          {TIME_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </Select>
        <Select label="Time Zone" value={form.time_zone ?? ''} onChange={(e) => set('time_zone', e.target.value)} className="sm:col-span-2">
          <option value="">—</option>
          {TIME_ZONE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </Select>
        <TextArea label="What do they need help with?" rows={4} value={form.message ?? ''} onChange={(e) => set('message', e.target.value)} className="sm:col-span-2" />
      </div>
    </Modal>
  );
}
