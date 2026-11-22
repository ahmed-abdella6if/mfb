import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/common/Seo';
import { ButtonLink } from '../components/common/Button';
import { SectionHeading } from '../components/common/SectionHeading';
import { Reveal } from '../components/common/Reveal';
import { Icon } from '../components/common/Icon';
import { ServiceCard } from '../components/services/ServiceCard';
import { PackageCard } from '../components/packages/PackageCard';
import { WhyFeatures } from '../components/sections/WhyFeatures';
import { ProcessSteps } from '../components/sections/ProcessSteps';
import { CtaSection } from '../components/sections/CtaSection';
import { PromoSection } from '../components/promotions/Promo';
import { useSiteContent } from '../hooks/useSiteContent';

export default function Home() {
  const { content } = useSiteContent();
  const { hero, content: copy, images } = content.settings;

  return (
    <>
      <Seo page="home" />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-black/10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.035)_1px,transparent_1px)] bg-[size:120px_100%]" />
        <div className="container-site relative grid gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-28 lg:pt-24">
          <div className="lg:col-span-7">
            <p className="eyebrow flex animate-fade-up items-center gap-3">
              <span className="h-px w-10 bg-ink" aria-hidden="true" />
              {hero.eyebrow}
            </p>
            <h1 className="display mt-7 animate-fade-up text-balance text-[2.6rem] leading-[1.04] [animation-delay:80ms] sm:text-6xl lg:text-[4.4rem]">
              {hero.headline}
            </h1>
            <p className="lead mt-7 max-w-xl animate-fade-up text-pretty [animation-delay:160ms]">{hero.description}</p>
            <div className="mt-10 flex animate-fade-up flex-col gap-3 [animation-delay:240ms] sm:flex-row">
              <ButtonLink to={hero.primary_cta_href || '/book-a-call'} size="lg" arrow>
                {hero.primary_cta_label}
              </ButtonLink>
              {hero.secondary_cta_label && (
                <ButtonLink to={hero.secondary_cta_href || '/services'} size="lg" variant="secondary">
                  {hero.secondary_cta_label}
                </ButtonLink>
              )}
            </div>
            {hero.trust_points.length > 0 && (
              <ul className="mt-12 flex animate-fade-up flex-col gap-3 border-t border-black/10 pt-8 [animation-delay:320ms] sm:flex-row sm:flex-wrap sm:gap-x-8">
                {hero.trust_points.map((t) => (
                  <li key={t} className="flex items-center gap-2.5 text-[14px] font-medium text-charcoal">
                    <span className="flex h-5 w-5 items-center justify-center bg-ink text-white">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="relative animate-fade-up [animation-delay:200ms] lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-mist sm:aspect-[16/11] lg:aspect-[4/5]">
              {images.hero && (
                <img
                  src={images.hero}
                  alt="Modern residential home"
                  className="img-mono h-full w-full object-cover"
                  {...{ fetchpriority: "high" }}
                  decoding="async"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" aria-hidden="true" />
            </div>
            <div className="absolute -bottom-8 left-4 right-4 bg-white p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.45)] sm:left-auto sm:right-6 sm:w-80 lg:-left-12 lg:right-auto">
              <p className="eyebrow">Your dedicated team</p>
              <ul className="mt-4 space-y-3">
                {content.services.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <Link to={`/services/${s.slug}`} className="group flex items-center gap-3 text-[14px] font-medium text-ink">
                      <span className="flex h-8 w-8 items-center justify-center border border-black/10 transition group-hover:bg-ink group-hover:text-white">
                        <Icon name={s.icon} className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </span>
                      {s.short_title || s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Audience strip */}
      {copy.audiences.length > 0 && (
        <section aria-label="Who we serve" className="border-b border-black/10 bg-white">
          <div className="container-site flex flex-col gap-4 py-10 lg:flex-row lg:items-center lg:gap-12">
            <p className="eyebrow shrink-0">Built for</p>
            <ul className="flex flex-wrap gap-x-10 gap-y-3">
              {copy.audiences.map((a) => (
                <li key={a} className="font-display text-lg text-graphite">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Seasonal campaign (managed in Admin → Promotional Campaigns) */}
      <PromoSection />

      {/* Services preview */}
      <section className="section bg-mist">
        <div className="container-site">
          <SectionHeading
            eyebrow={copy.services_preview.eyebrow}
            title={copy.services_preview.headline}
            description={copy.services_preview.description}
            action={
              <ButtonLink to="/services" variant="secondary" arrow>
                All services
              </ButtonLink>
            }
          />
          <div className="mt-16 grid gap-px border border-black/10 bg-black/10 md:grid-cols-2">
            {content.services.map((s, i) => (
              <Reveal key={s.id} delay={i * 70}>
                <ServiceCard service={s} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why preview */}
      <section className="section dark-surface bg-ink text-white">
        <div className="container-site">
          <SectionHeading
            tone="light"
            eyebrow={copy.why_preview.eyebrow}
            title={copy.why_preview.headline}
            description={copy.why_preview.description || undefined}
            action={
              <ButtonLink to="/why-mfb" variant="outline-light" arrow>
                Why M.F.B
              </ButtonLink>
            }
          />
          <div className="mt-16 border border-white/10">
            <WhyFeatures items={content.why} tone="dark" />
          </div>
        </div>
      </section>

      {/* Process preview */}
      {content.steps.length > 0 && (
        <section className="section">
          <div className="container-site">
            <SectionHeading
              eyebrow={copy.process_preview.eyebrow}
              title={copy.process_preview.headline}
              description={copy.process_preview.description || undefined}
              action={
                <ButtonLink to="/how-it-works" variant="secondary" arrow>
                  How it works
                </ButtonLink>
              }
            />
            <div className="mt-16 border border-black/10">
              <ProcessSteps steps={content.steps} />
            </div>
          </div>
        </section>
      )}

      {/* Packages preview */}
      <section className="section border-t border-black/10 bg-mist">
        <div className="container-site">
          <SectionHeading
            align="center"
            eyebrow={copy.packages_preview.eyebrow}
            title={copy.packages_preview.headline}
            description={copy.packages_preview.description}
          />
          <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:items-stretch lg:gap-0">
            {content.packages.map((p, i) => (
              <Reveal key={p.id} delay={i * 90} className="h-full">
                <PackageCard pkg={p} compact />
              </Reveal>
            ))}
          </div>
          <div className="mt-14 text-center">
            <ButtonLink to="/packages" variant="secondary" arrow>
              Compare packages
            </ButtonLink>
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
