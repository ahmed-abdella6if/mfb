import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { defaultContent } from '../content/defaults';
import type { Package, Promotion, SiteContent, SiteSettings } from '../types/content';

/** Fill keys that are missing (undefined/null) in `value` from `fallback`. Empty strings are respected. */
export function withDefaults<T>(value: unknown, fallback: T): T {
  if (value === undefined || value === null) return fallback;
  if (Array.isArray(fallback)) return (Array.isArray(value) ? value : fallback) as T;
  if (typeof fallback === 'object' && fallback !== null) {
    if (typeof value !== 'object' || Array.isArray(value)) return fallback;
    const out: Record<string, unknown> = { ...(value as Record<string, unknown>) };
    for (const [k, v] of Object.entries(fallback as Record<string, unknown>)) {
      out[k] = withDefaults((value as Record<string, unknown>)[k], v);
    }
    return out as T;
  }
  return value as T;
}

export function normalizeSettings(row: Partial<SiteSettings> | null): SiteSettings {
  return withDefaults(row, defaultContent.settings);
}

const sortFeatures = (p: Package): Package => ({
  ...p,
  package_features: [...(p.package_features ?? [])].sort((a, b) => a.sort_order - b.sort_order),
});

/** Loads all published website content in parallel. */
export async function fetchSiteContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured');

  const [settings, services, packages, steps, why, faqs, privacy, promotions] = await Promise.all([
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('services').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('packages').select('*, package_features(*)').eq('is_active', true).order('sort_order'),
    supabase.from('process_steps').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('why_choose_us').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('faqs').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('privacy_policy').select('*').eq('id', 1).maybeSingle(),
    // RLS returns only campaigns that are on, started and not expired.
    supabase.from('promotions').select('*').eq('is_active', true).order('sort_order'),
  ]);

  const firstError = [settings, services, packages, steps, why, faqs, privacy].find((r) => r.error)?.error;
  if (firstError) throw firstError;

  return {
    settings: normalizeSettings(settings.data as Partial<SiteSettings> | null),
    services: services.data ?? [],
    packages: ((packages.data ?? []) as Package[]).map(sortFeatures),
    steps: steps.data ?? [],
    why: why.data ?? [],
    faqs: faqs.data ?? [],
    privacy: privacy.data ? withDefaults(privacy.data, defaultContent.privacy) : defaultContent.privacy,
    // A missing promotions table (migration not applied yet) must not break the site.
    promotions: promotions.error ? [] : ((promotions.data ?? []) as Promotion[]),
  };
}
