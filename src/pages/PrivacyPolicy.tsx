import { Link } from 'react-router-dom';
import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { useSiteContent } from '../hooks/useSiteContent';
import { formatDate, slugify } from '../lib/utils';

export default function PrivacyPolicy() {
  const { content } = useSiteContent();
  const p = content.privacy;
  const s = content.settings;
  const updated = p.effective_date ?? p.updated_at ?? null;

  return (
    <>
      <Seo page="privacy-policy" />
      <PageHero
        crumbs={[{ label: p.title }]}
        eyebrow="Legal"
        title={p.title}
        description={updated ? `Last updated ${formatDate(updated, { dateStyle: 'long' })}` : undefined}
      />

      <section className="section pt-16">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          {p.sections.length > 1 && (
            <nav aria-label="Policy sections" className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-32">
                <p className="eyebrow">On this page</p>
                <ol className="mt-5 space-y-2.5 border-l border-black/10">
                  {p.sections.map((sec) => (
                    <li key={sec.heading}>
                      <a href={`#${slugify(sec.heading)}`} className="-ml-px block border-l border-transparent pl-4 text-[13.5px] text-steel transition hover:border-accent hover:text-ink">
                        {sec.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}

          <article className="max-w-3xl lg:col-span-8 lg:col-start-5">
            {p.intro && <p className="font-display text-xl leading-relaxed text-ink sm:text-2xl">{p.intro}</p>}
            {p.sections.map((sec) => (
              <section key={sec.heading} id={slugify(sec.heading)} className="scroll-mt-28 border-t border-black/10 pt-10 [&:not(:first-child)]:mt-10">
                <h2 className="font-display text-2xl text-ink">{sec.heading}</h2>
                {sec.body.split(/\n{2,}/).map((para, i) => (
                  <p key={i} className="mt-4 whitespace-pre-line text-[16px] leading-[1.8] text-graphite">
                    {para}
                  </p>
                ))}
              </section>
            ))}
            {(s.contact_email || s.phone) && (
              <div className="mt-12 border-l-[3px] border-accent bg-smoke p-6 text-[15px] text-graphite">
                Questions? Contact {s.company_name}
                {s.contact_email && (
                  <>
                    {' '}at{' '}
                    <a className="font-medium text-ink underline underline-offset-2" href={`mailto:${s.contact_email}`}>
                      {s.contact_email}
                    </a>
                  </>
                )}
                {s.phone && <> or call {s.phone}</>}. You can also visit our{' '}
                <Link to="/contact" className="font-medium text-ink underline underline-offset-2">
                  Contact page
                </Link>
                .
              </div>
            )}
          </article>
        </div>
      </section>
    </>
  );
}
