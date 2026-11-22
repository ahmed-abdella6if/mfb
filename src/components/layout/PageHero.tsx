import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Crumb {
  label: string;
  to?: string;
}

/**
 * Inner-page hero (dark). Breadcrumb, eyebrow, H1, intro and optional image/actions.
 * Actions passed as children should use the `light` / `outline-light` button variants.
 */
export function PageHero({
  eyebrow, title, description, crumbs, image, children, className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  image?: string | null;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('surface-ink relative isolate overflow-hidden', className)}>
      {/* Depth: fine vertical grid + a soft light falloff from the top-left */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:120px_100%]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-white/[0.05] blur-3xl" />
      <div className={cn('container-site relative grid gap-12 py-16 sm:py-20 lg:py-24', image && 'lg:grid-cols-12 lg:items-center')}>
        <div className={cn(image ? 'lg:col-span-7' : 'max-w-3xl')}>
          {crumbs && (
            <nav aria-label="Breadcrumb" className="mb-8 animate-fade-up">
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-white/60">
                <li>
                  <Link to="/" className="transition hover:text-white">
                    Home
                  </Link>
                </li>
                {crumbs.map((c) => (
                  <li key={c.label} className="flex items-center gap-1.5">
                    <ChevronRight className="h-3 w-3" aria-hidden="true" />
                    {c.to ? (
                      <Link to={c.to} className="transition hover:text-white">
                        {c.label}
                      </Link>
                    ) : (
                      <span aria-current="page" className="text-white/85">
                        {c.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {eyebrow && (
            <p className="eyebrow flex animate-fade-up items-center gap-3">
              <span className="eyebrow-rule" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="h1 mt-5 animate-fade-up text-balance text-white [animation-delay:80ms]">{title}</h1>
          {description && <p className="lead mt-6 max-w-2xl animate-fade-up text-pretty text-white/75 [animation-delay:160ms]">{description}</p>}
          {children && <div className="mt-9 animate-fade-up [animation-delay:240ms]">{children}</div>}
        </div>
        {image && (
          <div className="animate-fade-up [animation-delay:200ms] lg:col-span-5">
            <div className="relative aspect-[4/5] max-h-[460px] w-full overflow-hidden bg-white/5 shadow-deep sm:aspect-[16/10] lg:aspect-[4/5]">
              <img src={image} alt="" className="img-mono h-full w-full object-cover opacity-90" loading="eager" decoding="async" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10" aria-hidden="true" />
              <span className="absolute bottom-0 left-0 h-1 w-16 bg-accent" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
