import { Helmet } from 'react-helmet-async';
import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { ButtonLink } from '../components/common/Button';
import { FaqAccordion } from '../components/sections/FaqAccordion';
import { CtaSection } from '../components/sections/CtaSection';
import { useSiteContent } from '../hooks/useSiteContent';

export default function FAQ() {
  const { content } = useSiteContent();
  const page = content.settings.content.faq_page;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <>
      <Seo page="faq" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <PageHero crumbs={[{ label: content.settings.nav_labels.faq }]} eyebrow={page.eyebrow} title={page.headline} description={page.description} />

      <section className="section">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {content.faqs.length === 0 ? (
              <p className="text-graphite">No questions yet. Book a call and ask us anything.</p>
            ) : (
              <FaqAccordion faqs={content.faqs} />
            )}
          </div>
          <Reveal className="lg:col-span-4">
            <div className="dark-surface border-t-[3px] border-accent bg-ink p-8 text-white shadow-deep lg:sticky lg:top-32">
              <p className="eyebrow">Still have questions?</p>
              <p className="mt-4 font-display text-2xl leading-snug">Talk to us on a free 15-minute call.</p>
              <p className="mt-4 text-[15px] leading-relaxed text-white/75">No obligation. Tailored pricing. Straight answers, no pressure.</p>
              <ButtonLink to="/book-a-call" variant="accent" className="mt-8 w-full" arrow>
                Schedule a 15-Min Call
              </ButtonLink>
              <ButtonLink to="/contact" variant="outline-light" className="mt-3 w-full">
                Contact us
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
