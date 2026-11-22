import { useEffect, useState } from 'react';
import { useSiteContent } from './useSiteContent';
import type { PromoPage, Promotion } from '../types/content';

/** A campaign is live when it is on, has started and (if auto-hide is on) has not expired. */
export function isPromotionLive(p: Promotion, now = Date.now()) {
  if (!p.is_active) return false;
  if (p.starts_at && new Date(p.starts_at).getTime() > now) return false;
  if (p.auto_hide_after_expiry && new Date(p.ends_at).getTime() <= now) return false;
  return true;
}

/** Current time, re-rendering every `intervalMs` (shared by countdowns and expiry checks). */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}

/**
 * The live campaign to show (optionally on a given page section). An offer
 * disappears on its own the moment it expires — even for visitors who keep
 * the page open or have cached content.
 */
export function useActivePromotion(page?: PromoPage): Promotion | null {
  const { content } = useSiteContent();
  const list = content.promotions ?? [];
  const [now, setNow] = useState(() => Date.now());

  // Re-evaluate exactly when the next campaign starts or ends (plus a slow
  // safety tick), so an offer disappears the instant it expires.
  useEffect(() => {
    const t = Date.now();
    const next = list
      .flatMap((p) => [p.starts_at, p.ends_at])
      .filter((v): v is string => !!v)
      .map((v) => new Date(v).getTime())
      .filter((ms) => ms > t)
      .sort((a, b) => a - b)[0];
    const delay = Math.min(next ? next - t + 50 : 60_000, 60_000);
    const timer = window.setTimeout(() => setNow(Date.now()), delay);
    return () => window.clearTimeout(timer);
  }, [list, now]);

  return list.find((p) => isPromotionLive(p, now) && (!page || p.display_pages.includes(page))) ?? null;
}

/** Remaining time split into parts; null once the deadline has passed. */
export function timeLeft(endsAt: string, now: number) {
  const ms = new Date(endsAt).getTime() - now;
  if (!(ms > 0)) return null;
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/** "January 31, 2027" in U.S. Eastern Time (how offers are communicated). */
export function formatOfferDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'long', day: 'numeric', year: 'numeric' });
}
