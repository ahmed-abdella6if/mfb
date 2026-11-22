import { CalendarCheck, Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Seo } from '../components/common/Seo';
import { PageHero } from '../components/layout/PageHero';
import { Reveal } from '../components/common/Reveal';
import { ButtonLink } from '../components/common/Button';
import { useSiteContent } from '../hooks/useSiteContent';

export default function Contact() {
  const { content } = useSiteContent();
  const s = content.settings;
  const page = s.content.contact;

  const details: { icon: ReactNode; label: string; value: ReactNode }[] = [];
  if (s.contact_email)
    details.push({
      icon: <Mail className="h-5 w-5" strokeWidth={1.5} />,
      label: 'Email',
      value: <a href={`mailto:${s.contact_email}`} className="break-all underline-offset-4 hover:underline">{s.contact_email}</a>,
    });
  if (s.phone)
    details.push({
      icon: <Phone className="h-5 w-5" strokeWidth={1.5} />,
      label: 'Phone',
      value: <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className="underline-offset-4 hover:underline">{s.phone}</a>,
    });
  if (s.address)
    details.push({ icon: <MapPin className="h-5 w-5" strokeWidth={1.5} />, label: 'Address', value: <span className="whitespace-pre-line">{s.address}</span> });
  if (s.business_hours)
    details.push({ icon: <Clock className="h-5 w-5" strokeWidth={1.5} />, label: 'Hours', value: <span className="whitespace-pre-line">{s.business_hours}</span> });

  return (
    <>
      <Seo page="contact" />
      <PageHero crumbs={[{ label: s.nav_labels.contact }]} eyebrow={page.eyebrow} title={page.headline} description={page.intro} />

      <section className="section">
        <div className="container-site grid gap-6 lg:grid-cols-12">
          {/* Primary: book a call */}
          <Reveal className="dark-surface relative overflow-hidden bg-ink p-8 text-white sm:p-12 lg:col-span-7">
            {s.images.contact && (
              <img src={s.images.contact} alt="" loading="lazy" decoding="async" className="img-mono absolute inset-0 h-full w-full object-cover opacity-20" />
            )}
            <div className="relative">
              <span className="flex h-14 w-14 items-center justify-center bg-white text-ink">
                <CalendarCheck className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <p className="eyebrow mt-10 text-white/55">Fastest way to reach us</p>
              <h2 className="mt-4 font-display text-3xl leading-tight text-white sm:text-4xl">{s.content.booking.headline}</h2>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/70">{page.how_to_reach}</p>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-white/80">
                {s.content.booking.trust_points.map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="h-1 w-1 bg-white" aria-hidden="true" /> {t}
                  </li>
                ))}
              </ul>
              <ButtonLink to="/book-a-call" variant="light" size="lg" arrow className="mt-10">
                Request a call
              </ButtonLink>
            </div>
          </Reveal>

          {/* Direct details */}
          <Reveal delay={100} className="flex flex-col border border-black/10 bg-white p-8 sm:p-12 lg:col-span-5">
            <p className="eyebrow">Contact details</p>
            <h2 className="mt-4 font-display text-3xl text-ink">{s.business_name}</h2>
            {details.length > 0 ? (
              <dl className="mt-8 divide-y divide-black/10 border-t border-black/10">
                {details.map((d) => (
                  <div key={d.label} className="flex items-start gap-4 py-5">
                    <dt className="flex items-center gap-3 text-ink">
                      {d.icon}
                      <span className="sr-only">{d.label}</span>
                    </dt>
                    <dd className="text-[15.5px] text-charcoal">
                      <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-steel" aria-hidden="true">
                        {d.label}
                      </span>
                      {d.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-6 text-[15px] leading-relaxed text-graphite">
                The quickest way to reach our team is through the booking form. Tell us about your business and we'll get back to you by email.
              </p>
            )}
            <div className="mt-auto pt-8">
              <ButtonLink to="/faq" variant="link">
                Read common questions →
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
