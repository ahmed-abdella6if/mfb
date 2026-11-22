import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { PageHero } from '../../components/layout/PageHero';
import { Reveal } from '../../components/common/Reveal';
import { ButtonLink } from '../../components/common/Button';
import { Icon } from '../../components/common/Icon';
import { ProcessSteps } from '../../components/sections/ProcessSteps';
import { CtaSection } from '../../components/sections/CtaSection';
import { SectionHeading } from '../../components/common/SectionHeading';
import { useSiteContent } from '../../hooks/useSiteContent';
import NotFound from '../NotFound';
import { PromoNote } from '../../components/promotions/Promo';

/** Shared template for every service page. Content comes from the Services manager in the dashboard. */
export default function ServiceDetail({ slug: fixedSlug }: { slug?: string }) {
  const params = useParams();
  const slug = fixedSlug ?? params.slug;
  const { content } = useSiteContent();
  const service = content.services.find((s) => s.slug === slug);

  if (!service) return <NotFound />;

  const others = content.services.filter((s) => s.id !== service.id);
  const nav = content.settings.nav_labels;
  const bookHref = `/book-a-call?service=${encodeURIComponent(service.slug)}`;

  return (
    <>
      <Seo title={`${service.title} | ${content.settings.company_name}`} description={service.summary} image={service.image_url} />
      <PageHero
        crumbs={[{ label: nav.services, to: '/services' }, { label: service.short_title || service.title }]}
        eyebrow={nav.services}
        title={service.title}
        description={service.summary}
        image={service.image_url || content.settings.images.services}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink to={bookHref} size="lg" variant="light" arrow>
            {service.cta_label || 'Schedule a 15-Min Call'}
          </ButtonLink>
          <ButtonLink to="/packages" size="lg" variant="outline-light">
            View packages
          </ButtonLink>
        </div>
        <PromoNote page="service_pages" serviceSlug={service.slug} tone="dark" className="mt-6 max-w-xl" />
      </PageHero>

      {/* Overview */}
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <span className="flex h-16 w-16 items-center justify-center bg-ink text-accent-light shadow-card">
              <Icon name={service.icon} className="h-7 w-7" strokeWidth={1.4} />
            </span>
            <p className="eyebrow mt-8">Overview</p>
            <h2 className="h2 mt-4 text-balance">How we support your team</h2>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-6 lg:col-start-7">
            <p className="font-display text-2xl leading-snug text-ink sm:text-[1.7rem]">{service.description}</p>
          </Reveal>
        </div>
      </section>

      {/* Features & benefits */}
      {(service.features.length > 0 || service.benefits.length > 0) && (
        <section className="section surface-smoke">
          <div className="container-site grid gap-6 lg:grid-cols-2">
            {service.features.length > 0 && (
              <Reveal className="card-light p-8 sm:p-12">
                <p className="eyebrow">What's included</p>
                <h3 className="mt-3 font-display text-3xl text-ink">Features</h3>
                <ul className="mt-8 divide-y divide-black/10 border-t border-black/10">
                  {service.features.map((f) => (
                    <li key={f} className="flex items-center gap-4 py-4 text-[15.5px] text-charcoal">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-ink text-accent-light">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {service.benefits.length > 0 && (
              <Reveal delay={100} className="dark-surface border-t-[3px] border-accent bg-ink p-8 text-white shadow-deep sm:p-12">
                <p className="eyebrow">Why it matters</p>
                <h3 className="mt-3 font-display text-3xl text-white">Benefits</h3>
                <ul className="mt-8 space-y-6 border-t border-white/10 pt-8">
                  {service.benefits.map((b, i) => (
                    <li key={b} className="flex gap-5">
                      <span className="font-display text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-[16px] leading-relaxed text-white/80">{b}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Process */}
      {content.steps.length > 0 && (
        <section className="section">
          <div className="container-site">
            <SectionHeading
              eyebrow={content.settings.content.process_preview.eyebrow}
              title={content.settings.content.process_preview.headline}
              action={
                <ButtonLink to={bookHref} arrow>
                  {service.cta_label || 'Schedule a 15-Min Call'}
                </ButtonLink>
              }
            />
            <div className="mt-14 border border-black/10">
              <ProcessSteps steps={content.steps} />
            </div>
          </div>
        </section>
      )}

      {/* Other services */}
      {others.length > 0 && (
        <section className="surface-smoke py-16 sm:py-20">
          <div className="container-site">
            <p className="eyebrow">Explore other services</p>
            <ul className="mt-8 grid gap-px border border-black/[0.12] bg-black/[0.12] shadow-card sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.id}>
                  <Link to={`/services/${o.slug}`} className="group flex h-full items-center justify-between gap-4 bg-white p-6 transition-colors hover:bg-ink">
                    <span className="flex items-center gap-4">
                      <Icon name={o.icon} className="h-5 w-5 text-ink transition-colors group-hover:text-accent-light" strokeWidth={1.5} />
                      <span className="font-medium text-ink transition-colors group-hover:text-white">{o.short_title || o.title}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-accent-dark transition-colors group-hover:text-accent-light" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaSection />
    </>
  );
}
