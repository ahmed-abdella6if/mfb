import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { normalizeSettings } from '../../services/content';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useToast } from '../../components/common/Toast';
import { errorMessage } from '../../lib/utils';
import type { SiteSettings } from '../../types/content';

/* Path helpers for nested JSON editing ("content.about.headline") */
export function getPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj);
}
export function setPath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split('.');
  const clone = structuredClone(obj) as Record<string, unknown>;
  let cur = clone;
  keys.slice(0, -1).forEach((k) => {
    if (typeof cur[k] !== 'object' || cur[k] === null) cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  });
  cur[keys[keys.length - 1]] = value;
  return clone as T;
}

/** Loads site_settings into an editable draft with dirty tracking and save. */
export function useSettingsDraft() {
  const toast = useToast();
  const { reload } = useSiteContent();
  const [original, setOriginal] = useState<SiteSettings | null>(null);
  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: err } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (err) setError(errorMessage(err, 'Could not load settings.'));
    else {
      const s = normalizeSettings(data as Partial<SiteSettings> | null);
      setOriginal(s);
      setDraft(s);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const dirty = !!draft && !!original && JSON.stringify(draft) !== JSON.stringify(original);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = useCallback((path: string, value: unknown) => setDraft((d) => (d ? setPath(d, path, value) : d)), []);

  const save = useCallback(
    async (fields: (keyof SiteSettings)[]) => {
      if (!draft) return false;
      setSaving(true);
      try {
        const payload: Record<string, unknown> = {};
        fields.forEach((f) => (payload[f] = draft[f]));
        const { data: s } = await supabase.auth.getSession();
        payload.updated_by = s.session?.user.id ?? null;
        const { data, error: err } = await supabase.from('site_settings').update(payload).eq('id', 1).select('*').single();
        if (err) throw err;
        const next = normalizeSettings(data as Partial<SiteSettings>);
        setOriginal(next);
        setDraft(next);
        toast.success('Saved. Changes are now live on the website.');
        void reload();
        return true;
      } catch (e) {
        toast.error(errorMessage(e, 'Could not save.'));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [draft, reload, toast],
  );

  const reset = useCallback(() => setDraft(original), [original]);

  return { draft, set, save, saving, loading, error, reload: load, dirty, reset };
}
