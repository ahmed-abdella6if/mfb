import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defaultContent } from '../content/defaults';
import { fetchSiteContent } from '../services/content';
import type { SiteContent } from '../types/content';

type Status = 'loading' | 'ready' | 'fallback';

interface Ctx {
  content: SiteContent;
  status: Status;
  reload: () => Promise<void>;
}

const CACHE_KEY = 'mfb:site-content:v2';
const SiteContentContext = createContext<Ctx | null>(null);

function readCache(): SiteContent | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as SiteContent) : null;
  } catch {
    return null;
  }
}

function writeCache(c: SiteContent) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    /* storage unavailable — fine */
  }
}

/**
 * Provides website content from Supabase. A cached copy from the previous
 * visit renders instantly while fresh content loads (stale-while-revalidate),
 * so edits in the dashboard show up on the next page load without redeploys.
 */
export function SiteContentProvider({ children }: { children: ReactNode }) {
  const cached = useMemo(readCache, []);
  const [content, setContent] = useState<SiteContent>(cached ?? defaultContent);
  const [status, setStatus] = useState<Status>(cached ? 'ready' : 'loading');

  const reload = useCallback(async () => {
    try {
      const fresh = await fetchSiteContent();
      setContent(fresh);
      setStatus('ready');
      writeCache(fresh);
    } catch (e) {
      console.error('[M.F.B] Could not load website content, using built-in copy.', e);
      setStatus((s) => (s === 'ready' ? s : 'fallback'));
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return <SiteContentContext.Provider value={{ content, status, reload }}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
}

export function useSettings() {
  return useSiteContent().content.settings;
}
