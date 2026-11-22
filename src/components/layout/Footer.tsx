import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail, Phone, Youtube, MapPin, Clock } from 'lucide-react';
import { Logo } from '../common/Logo';
import { useSiteContent } from '../../hooks/useSiteContent';

function XIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const { content } = useSiteContent();
  const s = content.settings;
  const nav = s.nav_labels;
  const year = new Date().getFullYear();

  const socials = [
    { key: 'linkedin', href: s.social_links.linkedin, icon: Linkedin, label: 'LinkedIn' },
    { key: 'facebook', href: s.social_links.facebook, icon: Facebook, label: 'Facebook' },
    { key: 'instagram', href: s.social_links.instagram, icon: Instagram, label: 'Instagram' },
    { key: 'x', href: s.social_links.x, icon: XIcon, label: 'X' },
    { key: 'youtube', href: s.social_links.youtube, icon: Youtube, label: 'YouTube' },
  ].filter((x) => x.href);

  const company = [
    { to: '/about', label: nav.about },
    { to: '/how-it-works', label: nav.how_it_works },
    { to: '/why-mfb', label: 'Why M.F.B' },
    { to: '/packages', label: nav.packages },
    { to: '/faq', label: nav.faq },
    { to: '/contact', label: nav.contact },
  ];

  return (
    <footer className="surface-ink relative">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-accent/40" />
      <div className="container-site py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo tone="light" />
            {s.footer_text && <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-white/70">{s.footer_text}</p>}
            {socials.length > 0 && (
              <ul className="mt-7 flex gap-2">
                {socials.map(({ key, href, icon: I, label }) => (
                  <li key={key}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-10 w-10 items-center justify-center border border-white/15 text-white/75 transition hover:border-accent-light hover:bg-accent-light hover:text-ink"
                    >
                      <I className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-eyebrow text-accent-light">{nav.services}</h2>
              <ul className="mt-5 space-y-3">
                {content.services.map((sv) => (
                  <li key={sv.id}>
                    <Link to={`/services/${sv.slug}`} className="text-[14px] text-white/75 transition hover:text-white">
                      {sv.short_title || sv.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-eyebrow text-accent-light">Company</h2>
              <ul className="mt-5 space-y-3">
                {company.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-[14px] text-white/75 transition hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-eyebrow text-accent-light">Get in touch</h2>
              <ul className="mt-5 space-y-3.5 text-[14px] text-white/75">
                {s.contact_email && (
                  <li>
                    <a href={`mailto:${s.contact_email}`} className="flex items-start gap-2.5 break-all transition hover:text-white">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {s.contact_email}
                    </a>
                  </li>
                )}
                {s.phone && (
                  <li>
                    <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className="flex items-start gap-2.5 transition hover:text-white">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {s.phone}
                    </a>
                  </li>
                )}
                {s.address && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="whitespace-pre-line">{s.address}</span>
                  </li>
                )}
                {s.business_hours && (
                  <li className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="whitespace-pre-line">{s.business_hours}</span>
                  </li>
                )}
                <li>
                  <Link
                    to="/book-a-call"
                    className="inline-flex items-center gap-2 border-b border-white/30 pb-0.5 text-white transition hover:border-white"
                  >
                    {nav.cta} →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-8 text-[13px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {s.business_name}. All rights reserved.
          </p>
          <Link to="/privacy-policy" className="transition hover:text-white">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
