import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { Icon } from '../components/common/Icon';
import { ButtonLink } from '../components/common/Button';
import { CtaSection } from '../components/sections/CtaSection';
import { useSiteContent } from '../hooks/useSiteContent';

export default function WhyMFB() {
  const { content } = useSiteContent();
  const page = content.settings.content.why_page;
  const about = content.settings.content.about;

  return (
    <>
      <Seo page="why-mfb" />
      <PageHero crumbs={[{ label: 'Why M.F.B' }]} eyebrow={page.eyebrow} title={page.headline} description={about.body}>
        <ButtonLink to="/book-a-call" size="lg" variant="light" arrow>
          Schedule a 15-Min Call
        </ButtonLink>
      </PageHero>

      <section className="section">
        <div className="container-site space-y-px border border-black/[0.12] bg-black/[0.12] shadow-card">
          {content.why.map((w, i) => (
            <Reveal key={w.id} className="group grid gap-8 bg-white p-8 transition-colors duration-500 hover:bg-mist sm:p-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-16">
              <div className="flex items-center gap-6 lg:col-span-5">
                <span className="font-display text-6xl text-accent lg:text-7xl">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center bg-ink text-accent-light shadow-card">
                  <Icon name={w.icon} className="h-6 w-6" strokeWidth={1.4} />
                </span>
              </div>
              <div className="lg:col-span-7">
                <h2 className="font-display text-3xl text-ink sm:text-4xl">{w.title}</h2>
                <p className="lead mt-4">{w.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaSection />
    </>
  );
}
