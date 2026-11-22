import { Info } from 'lucide-react';
import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { PackageCard } from '../components/packages/PackageCard';
import { FaqAccordion } from '../components/sections/FaqAccordion';
import { CtaSection } from '../components/sections/CtaSection';
import { ButtonLink } from '../components/common/Button';
import { useSiteContent } from '../hooks/useSiteContent';
import { PromoBanner } from '../components/promotions/Promo';

export default function Packages() {
  const { content } = useSiteContent();
  const copy = content.settings.content;
  const pricingFaq = content.faqs.filter((f) => /cost|price|pricing|start small/i.test(f.question));

  return (
    <>
      <Seo page="packages" />
      <PageHero
        crumbs={[{ label: content.settings.nav_labels.packages }]}
        eyebrow={copy.packages_preview.eyebrow}
        title={copy.packages_preview.headline}
        description={copy.packages_preview.description}
      />

      <section className="section">
        <div className="container-site">
          <PromoBanner page="packages" className="mb-16" />
          {content.packages.length === 0 ? (
            <p className="text-graphite">Packages are being updated. Book a call and we'll put together a quote for you.</p>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch lg:gap-0">
              {content.packages.map((p, i) => (
                <Reveal key={p.id} delay={i * 90} className="h-full">
                  <PackageCard pkg={p} />
                </Reveal>
              ))}
            </div>
          )}

          {copy.packages_page.note && (
            <Reveal className="mt-16 flex flex-col items-start gap-5 card-light border-l-[3px] border-l-accent p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <p className="flex items-start gap-3 text-[15px] text-graphite">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent-dark" aria-hidden="true" />
                {copy.packages_page.note}
              </p>
              <ButtonLink to="/book-a-call" arrow className="shrink-0">
                Schedule 15-Min Call
              </ButtonLink>
            </Reveal>
          )}
        </div>
      </section>

      {pricingFaq.length > 0 && (
        <section className="section surface-smoke pt-20">
          <div className="container-site grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow">Pricing questions</p>
              <h2 className="h2 mt-4">Straight answers</h2>
              <ButtonLink to="/faq" variant="link" className="mt-6">
                See all FAQs →
              </ButtonLink>
            </Reveal>
            <div className="lg:col-span-8">
              <FaqAccordion faqs={pricingFaq} defaultOpen={null} />
            </div>
          </div>
        </section>
      )}

      <CtaSection />
    </>
  );
}
