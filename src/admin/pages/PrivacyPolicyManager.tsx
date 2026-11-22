import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { Card, ErrorBox, IconBtn, LoadingRows, PageHeader, TextArea, TextInput } from '../components/ui';
import { SaveBar } from '../components/SaveBar';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';
import { useSiteContent } from '../../hooks/useSiteContent';
import { errorMessage, todayISO } from '../../lib/utils';
import type { PolicySection, PrivacyPolicy } from '../../types/content';

/** Structured editor for the Privacy Policy: title, intro and ordered sections. */
export default function PrivacyPolicyManager() {
  const toast = useToast();
  const { reload: reloadSite } = useSiteContent();
  const [original, setOriginal] = useState<PrivacyPolicy | null>(null);
  const [draft, setDraft] = useState<PrivacyPolicy | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase.from('privacy_policy').select('*').eq('id', 1).maybeSingle();
    if (err) setError(errorMessage(err));
    else {
      const p = (data ?? { id: 1, title: 'Privacy Policy', intro: '', sections: [], effective_date: null }) as PrivacyPolicy;
      setOriginal(p);
      setDraft(p);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(original);
  const setSections = (sections: PolicySection[]) => setDraft((d) => (d ? { ...d, sections } : d));

  async function save() {
    if (!draft) return;
    if (!draft.title.trim()) return toast.error('A title is required.');
    if (draft.sections.some((s) => !s.heading.trim())) return toast.error('Every section needs a heading.');
    setSaving(true);
    const { data: s } = await supabase.auth.getSession();
    const payload = {
      title: draft.title.trim(),
      intro: draft.intro.trim(),
      sections: draft.sections.map((x) => ({ heading: x.heading.trim(), body: x.body.trim() })),
      effective_date: draft.effective_date || null,
      updated_by: s.session?.user.id ?? null,
    };
    const { data, error: err } = await supabase.from('privacy_policy').update(payload).eq('id', 1).select('*').single();
    setSaving(false);
    if (err) return toast.error(errorMessage(err));
    setOriginal(data as PrivacyPolicy);
    setDraft(data as PrivacyPolicy);
    toast.success('Privacy Policy saved and published.');
    void reloadSite();
  }

  return (
    <>
      <PageHeader
        title="Privacy Policy"
        description="Edit the policy shown at /privacy-policy. Separate paragraphs with a blank line. We recommend having your final policy reviewed by a legal professional."
        actions={
          <a href="/privacy-policy" target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-md border border-black/15 bg-white px-4 text-sm font-medium text-ink hover:bg-mist">
            View page <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      />
      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : loading || !draft ? (
        <Card>
          <LoadingRows />
        </Card>
      ) : (
        <div className="space-y-6">
          <Card title="Page">
            <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
              <TextInput label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <div>
                <TextInput label="Last updated date" type="date" value={draft.effective_date ?? ''} onChange={(e) => setDraft({ ...draft, effective_date: e.target.value || null })} />
                <button type="button" className="mt-1 text-[12px] text-steel underline-offset-2 hover:text-ink hover:underline" onClick={() => setDraft({ ...draft, effective_date: todayISO() })}>
                  Set to today
                </button>
              </div>
              <TextArea label="Introduction" rows={3} value={draft.intro} onChange={(e) => setDraft({ ...draft, intro: e.target.value })} className="sm:col-span-2" />
            </div>
          </Card>

          <Card
            title="Sections"
            description={`${draft.sections.length} section${draft.sections.length === 1 ? '' : 's'}`}
            actions={
              <button
                type="button"
                onClick={() => setSections([...draft.sections, { heading: '', body: '' }])}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-black/15 px-3 text-[13px] font-medium hover:bg-mist"
              >
                <Plus className="h-3.5 w-3.5" /> Add section
              </button>
            }
          >
            <ol className="space-y-4">
              {draft.sections.map((sec, i) => (
                <li key={i} className="rounded-lg border border-black/10 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[12px] font-medium uppercase tracking-wide text-steel">Section {i + 1}</span>
                    <div className="flex">
                      <IconBtn label="Move up" disabled={i === 0} onClick={() => { const n = [...draft.sections]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setSections(n); }}>
                        <ArrowUp className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn label="Move down" disabled={i === draft.sections.length - 1} onClick={() => { const n = [...draft.sections]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; setSections(n); }}>
                        <ArrowDown className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn label="Remove section" className="hover:text-red-700" onClick={() => setSections(draft.sections.filter((_, k) => k !== i))}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <TextInput label="Heading" value={sec.heading} onChange={(e) => { const n = [...draft.sections]; n[i] = { ...sec, heading: e.target.value }; setSections(n); }} />
                    <TextArea label="Content" rows={6} value={sec.body} onChange={(e) => { const n = [...draft.sections]; n[i] = { ...sec, body: e.target.value }; setSections(n); }} />
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      )}
      <SaveBar dirty={dirty} saving={saving} onReset={() => setDraft(original)} onSave={save} />
    </>
  );
}
