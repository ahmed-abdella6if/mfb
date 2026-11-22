import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { ButtonLink } from '../components/common/Button';
import { ProcessSteps } from '../components/sections/ProcessSteps';
import { WhyFeatures } from '../components/sections/WhyFeatures';
import { SectionHeading } from '../components/common/SectionHeading';
import { CtaSection } from '../components/sections/CtaSection';
import { useSiteContent } from '../hooks/useSiteContent';

export default function HowItWorks() {
  const { content } = useSiteContent();
  const { content: copy, images } = content.settings;
  const page = copy.how_it_works_page;

  return (
    <>
      <Seo page="how-it-works" />
      <PageHero
        crumbs={[{ label: content.settings.nav_labels.how_it_works }]}
        eyebrow={page.eyebrow}
        title={page.headline}
        description={page.description}
        image={images.process}
      >
        <ButtonLink to="/book-a-call" size="lg" arrow>
          Book a 15-minute call
        </ButtonLink>
      </PageHero>

      <section className="section">
        <div className="container-site grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
            <p className="eyebrow">{content.steps.length} simple steps</p>
            <h2 className="h2 mt-4 text-balance">Your dedicated team, up and running</h2>
            <p className="lead mt-5">Start with a short call. We handle the scoping, onboarding and training.</p>
            <ButtonLink to="/book-a-call" className="mt-8" arrow>
              Schedule a 15-Min Call
            </ButtonLink>
          </Reveal>
          <div className="lg:col-span-7 lg:col-start-6">
            <ProcessSteps steps={content.steps} variant="timeline" />
          </div>
        </div>
      </section>

      {content.why.length > 0 && (
        <section className="section border-t border-black/10 bg-mist">
          <div className="container-site">
            <SectionHeading eyebrow={copy.why_preview.eyebrow} title={copy.why_preview.headline} />
            <div className="mt-14 border border-black/10">
              <WhyFeatures items={content.why} />
            </div>
          </div>
        </section>
      )}

      <CtaSection />
    </>
  );
}
