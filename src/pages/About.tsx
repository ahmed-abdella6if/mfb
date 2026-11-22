import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { SectionHeading } from '../components/common/SectionHeading';
import { ButtonLink } from '../components/common/Button';
import { ServiceCard } from '../components/services/ServiceCard';
import { CtaSection } from '../components/sections/CtaSection';
import { useSiteContent } from '../hooks/useSiteContent';

export default function About() {
  const { content } = useSiteContent();
  const { content: copy, images } = content.settings;
  const about = copy.about;

  return (
    <>
      <Seo page="about" />
      <PageHero
        crumbs={[{ label: content.settings.nav_labels.about }]}
        eyebrow={about.eyebrow}
        title={about.headline}
        description={about.intro}
        image={images.about}
      >
        <ButtonLink to="/book-a-call" size="lg" variant="light" arrow>
          Schedule a 15-Min Call
        </ButtonLink>
      </PageHero>

      {/* Positioning */}
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow flex items-center gap-3">
              <span className="eyebrow-rule" aria-hidden="true" />
              Our focus
            </p>
            <h2 className="h2 mt-4 text-balance">Helping real estate professionals focus on closing deals</h2>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-6 lg:col-start-7">
            <p className="font-display text-2xl leading-snug text-ink sm:text-[1.75rem]">{about.intro}</p>
            <p className="lead mt-6">{about.body}</p>
          </Reveal>
        </div>
      </section>

      {/* Highlights */}
      <section className="section surface-charcoal">
        <div className="container-site">
          <SectionHeading tone="light" eyebrow="Why clients choose us" title={about.highlights_title} />
          <ol className="mt-16 border-t border-white/10">
            {about.highlights.map((h, i) => (
              <Reveal
                as="li"
                key={h.title}
                delay={i * 60}
                className="grid gap-4 border-b border-white/10 py-9 sm:grid-cols-12 sm:items-baseline sm:gap-8"
              >
                <span className="font-display text-sm text-accent sm:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-display text-2xl text-white sm:col-span-5">{h.title}</h3>
                <p className="text-[15.5px] leading-relaxed text-white/75 sm:col-span-6">{h.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Audiences */}
      {copy.audiences.length > 0 && (
        <section className="section surface-smoke">
          <div className="container-site">
            <SectionHeading eyebrow="Our clients" title={about.audiences_title} />
            <ul className="mt-14 grid gap-px border border-black/[0.12] bg-black/[0.12] shadow-card sm:grid-cols-2 lg:grid-cols-5">
              {copy.audiences.map((a, i) => (
                <Reveal as="li" key={a} delay={i * 60} className="group bg-white p-8 transition-colors duration-300 hover:bg-charcoal">
                  <span className="font-display text-sm text-accent-dark">{String(i + 1).padStart(2, '0')}</span>
                  <p className="mt-6 font-display text-xl leading-snug text-ink transition-colors duration-300 group-hover:text-white">{a}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Services */}
      <section className="section">
        <div className="container-site">
          <SectionHeading
            eyebrow={copy.services_preview.eyebrow}
            title={copy.services_preview.headline}
            action={
              <ButtonLink to="/services" variant="secondary" arrow>
                All services
              </ButtonLink>
            }
          />
          <div className="mt-14 grid gap-px border border-black/[0.12] bg-black/[0.12] shadow-card md:grid-cols-2 lg:grid-cols-4">
            {content.services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
