import { Check } from 'lucide-react';
import { ButtonLink } from '../common/Button';
import type { Package } from '../../types/content';
import { cn } from '../../lib/utils';
import { Ornament, usePackagePromoBadge } from '../promotions/Promo';

export function PackageCard({ pkg, compact = false }: { pkg: Package; compact?: boolean }) {
  const featured = pkg.is_featured;
  const features = compact ? pkg.package_features.slice(0, 5) : pkg.package_features;
  const hidden = pkg.package_features.length - features.length;
  const promoBadge = usePackagePromoBadge(pkg.slug);

  return (
    <article
      className={cn(
        'relative flex h-full flex-col p-8 transition-all duration-500 sm:p-10',
        featured
          ? 'dark-surface bg-ink text-white shadow-[0_40px_90px_-40px_rgba(0,0,0,0.6)] lg:-my-4 lg:py-14'
          : 'border border-black/10 bg-white hover:-translate-y-1 hover:border-black/25 hover:shadow-[0_24px_60px_-28px_rgba(10,10,10,0.3)]',
      )}
    >
      {promoBadge && (
        <p
          className={cn(
            'mb-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]',
            featured ? 'text-white/70' : 'text-graphite',
          )}
        >
          <Ornament className="h-2.5 w-2.5" />
          {promoBadge}
        </p>
      )}
      <div className="flex items-center justify-between gap-4">
        <h3 className={cn('font-display text-[1.75rem] leading-none', featured ? 'text-white' : 'text-ink')}>{pkg.name}</h3>
        {pkg.badge && (
          <span
            className={cn(
              'border px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em]',
              featured ? 'border-white/30 text-white' : 'border-black/15 text-graphite',
            )}
          >
            {pkg.badge}
          </span>
        )}
      </div>

      {pkg.show_price && pkg.price_label ? (
        <p className={cn('mt-6 font-display text-3xl', featured ? 'text-white' : 'text-ink')}>{pkg.price_label}</p>
      ) : (
        <p className={cn('mt-6 text-[12px] font-semibold uppercase tracking-[0.16em]', featured ? 'text-white/50' : 'text-steel')}>
          Custom quote
        </p>
      )}

      <p className={cn('mt-4 text-[15px] leading-relaxed', featured ? 'text-white/70' : 'text-graphite')}>{pkg.description}</p>

      <ul className={cn('mt-8 space-y-3.5 border-t pt-8', featured ? 'border-white/10' : 'border-black/10')}>
        {features.map((f) => (
          <li key={f.id} className="flex items-start gap-3 text-[14.5px]">
            <span
              className={cn(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center',
                featured ? 'bg-white text-ink' : 'bg-ink text-white',
              )}
            >
              <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className={featured ? 'text-white/85' : 'text-charcoal'}>{f.label}</span>
          </li>
        ))}
        {hidden > 0 && (
          <li className={cn('pl-8 text-[13px]', featured ? 'text-white/50' : 'text-steel')}>+ {hidden} more included</li>
        )}
      </ul>

      {!compact && pkg.perfect_for && (
        <div className={cn('mt-8 p-5 text-[14px] leading-relaxed', featured ? 'bg-white/5 text-white/75' : 'bg-mist text-graphite')}>
          <p className={cn('mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]', featured ? 'text-white/50' : 'text-steel')}>
            Perfect for
          </p>
          {pkg.perfect_for}
        </div>
      )}

      <div className="mt-auto pt-10">
        <ButtonLink to={pkg.cta_href || '/book-a-call'} variant={featured ? 'light' : 'primary'} className="w-full" arrow>
          {pkg.cta_label}
        </ButtonLink>
      </div>
    </article>
  );
}
