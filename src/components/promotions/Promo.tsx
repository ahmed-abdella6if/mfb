import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { ButtonLink } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { Countdown } from './Countdown';
import { formatOfferDate, useActivePromotion } from '../../hooks/usePromotion';
import { cn, isInternal } from '../../lib/utils';
import type { Promotion } from '../../types/content';

/** Fine-line four-point star: the campaign's only festive detail. */
export function Ornament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-3 w-3', className)} aria-hidden="true">
      <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" fill="currentColor" />
    </svg>
  );
}

const paragraphs = (t: string) => t.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

/* ------------------------------------------------------------------ Announcement bar (site-wide) */
const DISMISS_KEY = 'mfb:promo-bar-dismissed';

export function AnnouncementBar() {
  const promo = useActivePromotion();
  const key = promo ? `${promo.id}:${promo.updated_at ?? ''}` : '';
  const [dismissed, setDismissed] = useState(true);

  // Per-visit dismissal; reappears if the campaign is edited.
  useEffect(() => {
    try {
      setDismissed(!!key && sessionStorage.getItem(DISMISS_KEY) === key);
    } catch {
      setDismissed(false);
    }
  }, [key]);

  if (!promo || !promo.show_announcement_bar || dismissed) return null;

  const text = promo.announcement_text || promo.name;
  const linkCls = 'group inline-flex items-center gap-1.5 whitespace-nowrap border-b border-white/30 pb-px font-medium text-white transition hover:border-white';

  return (
    <div className="dark-surface relative z-[60] bg-ink text-white" role="region" aria-label="Seasonal offer">
      <div className="container-site flex min-h-[44px] items-center justify-center gap-x-5 gap-y-1 py-2 pr-10 text-[12.5px] sm:text-[13px]">
        <Ornament className="hidden h-2.5 w-2.5 shrink-0 text-accent-light sm:block" />
        <p className="text-center text-white/85">
          <span className="font-medium text-white">{text}</span>
          <span className="hidden text-white/65 xl:inline"> · Ends {formatOfferDate(promo.ends_at)}</span>
        </p>
        {promo.show_countdown && <Countdown endsAt={promo.ends_at} variant="inline" className="hidden text-[12px] text-white/70 xl:inline-flex" />}
        {isInternal(promo.cta_href) ? (
          <Link to={promo.cta_href} className={cn(linkCls, 'hidden sm:inline-flex')}>
            {promo.cta_label} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        ) : (
          <a href={promo.cta_href} className={cn(linkCls, 'hidden sm:inline-flex')}>
            {promo.cta_label}
          </a>
        )}
      </div>
      {/* Small screens: the whole bar is the link */}
      <Link to={isInternal(promo.cta_href) ? promo.cta_href : '/book-a-call'} className="absolute inset-0 sm:hidden" aria-label={promo.cta_label} />
      <button
        type="button"
        onClick={() => {
          try {
            sessionStorage.setItem(DISMISS_KEY, key);
          } catch {
            /* ignore */
          }
          setDismissed(true);
        }}
        className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-white/65 transition hover:text-white"
        aria-label="Dismiss announcement"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ Home page feature section */
export function PromoSection() {
  const promo = useActivePromotion('home');
  if (!promo) return null;

  return (
    <section className="surface-charcoal relative isolate overflow-hidden" aria-labelledby="promo-heading">
      {/* Subtle festive detail: fine grid + a few faint stars */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:120px_100%]" />
      <Ornament className="absolute right-[8%] top-16 -z-10 hidden h-6 w-6 text-white/10 lg:block" />
      <Ornament className="absolute right-[22%] top-40 -z-10 hidden h-3 w-3 text-white/15 lg:block" />
      <Ornament className="absolute bottom-20 left-[46%] -z-10 hidden h-4 w-4 text-white/[0.07] lg:block" />

      <div className="container-site grid grid-cols-1 gap-12 py-16 sm:gap-14 sm:py-24 lg:grid-cols-12 lg:gap-12 lg:py-28">
        <Reveal className="min-w-0 lg:col-span-7">
          <p className="eyebrow flex items-center gap-3">
            <Ornament className="h-2.5 w-2.5 text-accent" />
            {promo.eyebrow || promo.name}
          </p>
          <h2 id="promo-heading" className="h2 mt-5 text-balance text-white lg:text-[3.25rem]">
            {promo.headline}
          </h2>
          <div className="mt-7 max-w-2xl space-y-4">
            {paragraphs(promo.description).map((p, i) => (
              <p key={i} className={cn('leading-relaxed', i === 0 ? 'text-lg text-white/85' : 'text-[15.5px] text-white/70')}>
                {p}
              </p>
            ))}
          </div>
          {promo.occasions.length > 0 && (
            <ul className="mt-9 flex flex-wrap gap-2" aria-label="Celebrating">
              {promo.occasions.map((o) => (
                <li key={o} className="border border-white/15 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/75 sm:px-3.5 sm:text-[11.5px] sm:tracking-[0.14em]">
                  {o}
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={120} className="min-w-0 lg:col-span-5 lg:self-center">
          <div className="border border-white/12 bg-white/[0.03] p-5 sm:p-9 lg:p-7 xl:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-white/60">Offer ends {formatOfferDate(promo.ends_at)}</p>
            {promo.show_countdown && <Countdown endsAt={promo.ends_at} className="mt-5" />}
            {promo.expiration_message && <p className="mt-6 text-[15px] leading-relaxed text-white/75">{promo.expiration_message}</p>}
            <ButtonLink to={promo.cta_href} variant="accent" size="lg" arrow className="mt-8 w-full">
              {promo.cta_label}
            </ButtonLink>
            {promo.terms_note && <p className="mt-5 text-[12.5px] leading-relaxed text-white/60">{promo.terms_note}</p>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Compact banner (Packages / Services pages) */
export function PromoBanner({ page, className }: { page: 'packages' | 'services'; className?: string }) {
  const promo = useActivePromotion(page);
  if (!promo) return null;
  return <PromoStrip promo={promo} className={className} />;
}

function PromoStrip({ promo, className }: { promo: Promotion; className?: string }) {
  return (
    <Reveal className={cn('surface-charcoal relative overflow-hidden border-l-[3px] border-accent shadow-deep', className)}>
      <Ornament className="absolute -right-3 -top-3 h-20 w-20 text-white/[0.04]" />
      <div className="relative grid grid-cols-1 gap-8 p-5 sm:p-10 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 lg:col-span-7">
          <p className="eyebrow flex items-center gap-2.5">
            <Ornament className="h-2.5 w-2.5 text-accent" /> {promo.eyebrow || promo.name}
          </p>
          <h2 className="mt-3 font-display text-2xl leading-snug text-white sm:text-3xl">{promo.headline}</h2>
          {promo.expiration_message && <p className="mt-3 text-[15px] text-white/65">{promo.expiration_message}</p>}
          {promo.terms_note && <p className="mt-2 text-[12.5px] text-white/60">{promo.terms_note}</p>}
        </div>
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5 lg:items-end">
          {promo.show_countdown && <Countdown endsAt={promo.ends_at} className="lg:max-w-[20rem]" />}
          <ButtonLink to={promo.cta_href} variant="accent" arrow className="w-full sm:w-auto">
            {promo.cta_label}
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ Quiet note (service pages, Book a Call) */
export function PromoNote({ page, serviceSlug, tone = 'light', className }: {
  page: 'service_pages' | 'book_a_call';
  serviceSlug?: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const promo = useActivePromotion(page);
  const [params] = useSearchParams();
  if (!promo) return null;
  // Visitors who arrived via the campaign CTA already see the offer in the form.
  if (page === 'book_a_call' && params.get('offer') === promo.slug) return null;
  if (page === 'service_pages' && (!serviceSlug || !promo.service_slugs.includes(serviceSlug))) return null;

  return (
    <div
      className={cn(
        'flex items-start gap-3 border px-4 py-3.5 text-[14px] leading-relaxed',
        tone === 'dark' ? 'border-accent/40 bg-white/[0.04] text-white/80' : 'border-black/10 border-l-accent border-l-[3px] bg-white text-graphite shadow-card',
        className,
      )}
    >
      <Ornament className={cn('mt-1.5 h-2.5 w-2.5 shrink-0', tone === 'dark' ? 'text-white' : 'text-ink')} />
      <p>
        <span className={cn('font-semibold', tone === 'dark' ? 'text-white' : 'text-ink')}>{promo.name}.</span>{' '}
        {page === 'service_pages' ? 'Special rates are available on this service for a limited time.' : 'Special rates are available on selected services — we’ll confirm which apply in your quote.'}{' '}
        {promo.expiration_message}
      </p>
    </div>
  );
}

/** Small badge for package cards selected in the campaign. */
export function usePackagePromoBadge(slug: string): string | null {
  const promo = useActivePromotion('packages');
  if (!promo || !promo.badge_package_slugs.includes(slug)) return null;
  return promo.badge_label || 'Seasonal Offer';
}
