import { useCallback, useEffect, useState } from 'react';
import { Btn, Card, ErrorBox, LoadingRows, PageHeader, Select, TextInput, Toggle, Badge } from '../components/ui';
import { SchemaFields, type FieldDef } from '../components/SchemaFields';
import { ImageField } from '../components/ImageField';
import { SaveBar } from '../components/SaveBar';
import { Tabs } from '../components/Tabs';
import { useSettingsDraft } from '../hooks/useSettingsDraft';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';
import { useAuth, type Profile } from '../../hooks/useAuth';
import { EMAIL_RE, errorMessage, formatDate } from '../../lib/utils';
import { SEO_PAGES, type SiteSettings } from '../../types/content';

type TabId = 'general' | 'contact' | 'navigation' | 'social' | 'seo' | 'notifications' | 'team';
const TABS: { id: TabId; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'contact', label: 'Contact' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'social', label: 'Social media' },
  { id: 'seo', label: 'SEO' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'team', label: 'Admin users' },
];

const SAVE_FIELDS: (keyof SiteSettings)[] = [
  'company_name', 'business_name', 'tagline', 'logo_url', 'footer_text', 'contact_email', 'phone', 'address', 'business_hours',
  'nav_labels', 'social_links', 'seo',
];

export default function Settings() {
  const [tab, setTab] = useState<TabId>('general');
  const { draft, set, save, saving, loading, error, reload, dirty, reset } = useSettingsDraft();
  const toast = useToast();

  function validateAndSave() {
    if (draft?.contact_email && !EMAIL_RE.test(draft.contact_email)) {
      toast.error('Please enter a valid contact email.');
      setTab('contact');
      return;
    }
    if (!draft?.company_name.trim()) {
      toast.error('Company name is required.');
      setTab('general');
      return;
    }
    const bad = Object.entries(draft.social_links ?? {}).find(([, v]) => v && !/^https?:\/\//.test(v));
    if (bad) {
      toast.error(`The ${bad[0]} link must start with https://`);
      setTab('social');
      return;
    }
    void save(SAVE_FIELDS);
  }

  const standalone = tab === 'notifications' || tab === 'team';

  return (
    <>
      <PageHeader title="Website Settings" description="Company details, logo, navigation, contact information, SEO and notifications." />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === 'notifications' ? (
        <NotificationSettings />
      ) : tab === 'team' ? (
        <TeamSettings />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : loading || !draft ? (
        <Card>
          <LoadingRows />
        </Card>
      ) : (
        <div className="space-y-6">
          {tab === 'general' && (
            <>
              <Card title="Brand">
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput label="Company name" value={draft.company_name} onChange={(e) => set('company_name', e.target.value)} hint="Shown as the text logo when no logo is uploaded." />
                    <TextInput label="Business name" value={draft.business_name} onChange={(e) => set('business_name', e.target.value)} hint="Used in the footer and page titles." />
                    <TextInput label="Tagline" value={draft.tagline ?? ''} onChange={(e) => set('tagline', e.target.value)} className="sm:col-span-2" />
                  </div>
                  <ImageField
                    label="Logo"
                    preview="logo"
                    folder="logo"
                    value={draft.logo_url}
                    onChange={(v) => set('logo_url', v)}
                    hint="SVG or transparent PNG works best. Leave empty to use the text logo."
                  />
                </div>
              </Card>
              <Card title="Footer">
                <SchemaFields data={draft} set={set} fields={[{ path: 'footer_text', label: 'Footer description', type: 'textarea', rows: 3 }]} />
              </Card>
            </>
          )}

          {tab === 'contact' && (
            <Card title="Contact details" description="Shown on the Contact page, footer and Privacy Policy. Leave a field empty to hide it.">
              <SchemaFields
                data={draft}
                set={set}
                fields={[
                  { path: 'contact_email', label: 'Contact email', type: 'text' },
                  { path: 'phone', label: 'Phone number', type: 'text' },
                  { path: 'address', label: 'Address', type: 'textarea', rows: 2 },
                  { path: 'business_hours', label: 'Business hours', type: 'textarea', rows: 2 },
                ]}
              />
            </Card>
          )}

          {tab === 'navigation' && (
            <Card title="Navigation labels" description="Text used in the header, mobile menu and footer.">
              <SchemaFields
                data={draft}
                set={set}
                fields={(
                  [
                    ['home', 'Home'], ['about', 'About Us'], ['services', 'Services'], ['packages', 'Packages'],
                    ['how_it_works', 'How It Works'], ['faq', 'FAQ'], ['contact', 'Contact'], ['cta', 'Header button'],
                  ] as const
                ).map(([k, l]) => ({ path: `nav_labels.${k}`, label: l, type: 'text' }) as FieldDef)}
              />
            </Card>
          )}

          {tab === 'social' && (
            <Card title="Social media" description="Icons appear in the footer for any link you add.">
              <SchemaFields
                data={draft}
                set={set}
                fields={(['linkedin', 'facebook', 'instagram', 'x', 'youtube'] as const).map(
                  (k) => ({ path: `social_links.${k}`, label: k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1), type: 'text', hint: 'https://…' }) as FieldDef,
                )}
              />
            </Card>
          )}

          {tab === 'seo' && (
            <Card title="Search engine titles & descriptions" description="Titles work best under 60 characters, descriptions under 160. Service pages use each service's title and summary.">
              <div className="divide-y divide-black/[0.06]">
                {SEO_PAGES.map((p) => {
                  const entry = draft.seo[p.key] ?? { title: '', description: '' };
                  return (
                    <div key={p.key} className="grid gap-3 py-4 first:pt-0 last:pb-0 lg:grid-cols-[160px_1fr]">
                      <div>
                        <p className="text-sm font-medium text-ink">{p.label}</p>
                        <p className="text-[12px] text-steel">{p.path}</p>
                      </div>
                      <div className="space-y-2">
                        <TextInput
                          label="Title"
                          value={entry.title}
                          hint={`${entry.title.length} characters`}
                          onChange={(e) => set(`seo.${p.key}`, { ...entry, title: e.target.value })}
                        />
                        <TextInput
                          label="Description"
                          value={entry.description}
                          hint={`${entry.description.length} characters`}
                          onChange={(e) => set(`seo.${p.key}`, { ...entry, description: e.target.value })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      )}

      {!standalone && <SaveBar dirty={dirty} saving={saving} onReset={reset} onSave={validateAndSave} />}
    </>
  );
}

/* ------------------------------------------------------------------ Notifications (private table) */
function NotificationSettings() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [confirm, setConfirm] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase.from('notification_settings').select('*').eq('id', 1).maybeSingle();
    if (err) setError(errorMessage(err));
    else {
      setEmail(data?.admin_notification_email ?? '');
      setConfirm(data?.send_customer_confirmation ?? true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (email && !EMAIL_RE.test(email.trim())) return toast.error('Please enter a valid email address.');
    setSaving(true);
    const { error: err } = await supabase
      .from('notification_settings')
      .update({ admin_notification_email: email.trim() || null, send_customer_confirmation: confirm })
      .eq('id', 1);
    setSaving(false);
    if (err) toast.error(errorMessage(err));
    else toast.success('Notification settings saved.');
  }

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (loading) return <Card><LoadingRows rows={2} /></Card>;

  return (
    <Card title="Email notifications" description="These settings are private and never shown on the website.">
      <div className="max-w-xl space-y-5">
        <TextInput
          label="Send new booking requests to"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          hint="Every new booking request is emailed here with a link to the lead. If empty, the ADMIN_NOTIFICATION_EMAIL server setting is used."
        />
        <Toggle
          label="Send customers a confirmation email"
          description="Acknowledges that we received their request. It never says the meeting is booked."
          checked={confirm}
          onChange={setConfirm}
        />
        <Btn onClick={save} loading={saving}>
          Save notification settings
        </Btn>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ Admin users / roles */
function TeamSettings() {
  const toast = useToast();
  const { profile: me } = useAuth();
  const [users, setUsers] = useState<(Profile & { created_at: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('profiles').select('id, email, full_name, role, created_at').order('created_at');
    if (error) toast.error(errorMessage(error));
    setUsers((data ?? []) as (Profile & { created_at: string })[]);
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setRole(id: string, role: string) {
    setBusy(id);
    const { error } = await supabase.from('profiles').update({ role: role || null }).eq('id', id);
    setBusy(null);
    if (error) toast.error(errorMessage(error));
    else {
      toast.success('Access updated.');
      void load();
    }
  }

  return (
    <Card
      title="Admin users"
      description="People who can sign in to this dashboard. New accounts are invited from Supabase → Authentication → Users; then grant access here."
      bodyClassName="p-0"
    >
      {loading ? (
        <LoadingRows rows={3} />
      ) : (
        <ul className="divide-y divide-black/[0.06]">
          {users.map((u) => (
            <li key={u.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {u.full_name || u.email} {u.id === me?.id && <Badge tone="outline">You</Badge>}
                </p>
                <p className="truncate text-[12.5px] text-steel">
                  {u.email} · added {formatDate(u.created_at)}
                </p>
              </div>
              <Select
                label="Access"
                className="w-full sm:w-48"
                value={u.role ?? ''}
                disabled={busy === u.id || u.id === me?.id}
                onChange={(e) => setRole(u.id, e.target.value)}
              >
                <option value="">No access</option>
                <option value="admin">Administrator</option>
              </Select>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
