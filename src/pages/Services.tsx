import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { ButtonLink } from '../components/common/Button';
import { ServiceCard } from '../components/services/ServiceCard';
import { SectionHeading } from '../components/common/SectionHeading';
import { CtaSection } from '../components/sections/CtaSection';
import { useSiteContent } from '../hooks/useSiteContent';
import { PromoBanner } from '../components/promotions/Promo';

export default function Services() {
  const { content } = useSiteContent();
  const { content: copy, images } = content.settings;
  const page = copy.services_page;

  return (
    <>
      <Seo page="services" />
      <PageHero
        crumbs={[{ label: content.settings.nav_labels.services }]}
        eyebrow={page.eyebrow}
        title={page.headline}
        description={page.description}
        image={images.services}
      >
        <ButtonLink to="/book-a-call" size="lg" variant="light" arrow>
          Schedule a 15-Min Call
        </ButtonLink>
      </PageHero>

      <section className="section">
        <div className="container-site">
          <PromoBanner page="services" className="mb-16" />
          <SectionHeading
            eyebrow={copy.services_preview.eyebrow}
            title={copy.services_preview.headline}
            description={copy.services_preview.description}
          />
          {content.services.length === 0 ? (
            <p className="mt-14 text-graphite">Our services are being updated. Please check back shortly or book a call.</p>
          ) : (
            <div className="mt-16 grid gap-px border border-black/[0.12] bg-black/[0.12] shadow-card md:grid-cols-2">
              {content.services.map((s, i) => (
                <Reveal key={s.id} delay={i * 70}>
                  <ServiceCard service={s} index={i} detailed />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section surface-smoke">
        <div className="container-site grid gap-10 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="eyebrow-rule" aria-hidden="true" />
              {copy.packages_preview.eyebrow}
            </p>
            <h2 className="h2 mt-4 text-balance">{copy.packages_preview.headline}</h2>
            <p className="lead mt-5 max-w-xl">{copy.packages_preview.description}</p>
          </Reveal>
          <Reveal delay={100} className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink to="/packages" variant="secondary" size="lg" arrow>
              View packages
            </ButtonLink>
            <ButtonLink to="/how-it-works" variant="link" size="lg">
              How it works
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
