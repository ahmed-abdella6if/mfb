import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { Logo } from '../common/Logo';
import { ButtonLink } from '../common/Button';
import { Icon } from '../common/Icon';
import { useSiteContent } from '../../hooks/useSiteContent';
import { cn } from '../../lib/utils';

export function Header() {
  const { content } = useSiteContent();
  const { nav_labels: nav } = content.settings;
  const services = content.services;
  const { pathname } = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [menuTop, setMenuTop] = useState(76);
  const closeTimer = useRef<number>();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
    setMobileServicesOpen(false);
  }, [pathname]);

  // Lock body scroll + Escape to close on mobile.
  useEffect(() => {
    if (mobileOpen && headerRef.current) setMenuTop(Math.max(0, headerRef.current.getBoundingClientRect().bottom));
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setServicesOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  // Click outside closes the dropdown.
  useEffect(() => {
    if (!servicesOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setServicesOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [servicesOpen]);

  const links = [
    { to: '/', label: nav.home, end: true },
    { to: '/about', label: nav.about },
    { to: '/services', label: nav.services, dropdown: true },
    { to: '/packages', label: nav.packages },
    { to: '/how-it-works', label: nav.how_it_works },
    { to: '/faq', label: nav.faq },
    { to: '/contact', label: nav.contact },
  ];

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative whitespace-nowrap px-1 py-2 text-[14px] font-medium transition-colors duration-200',
      'after:absolute after:inset-x-1 after:-bottom-0.5 after:h-[2px] after:origin-left after:bg-accent after:transition-transform after:duration-300',
      isActive ? 'text-ink after:scale-x-100' : 'text-graphite hover:text-ink after:scale-x-0 hover:after:scale-x-100',
    );

  const servicesActive = pathname.startsWith('/services');

  return (
    <>
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-50 w-full border-b bg-white/90 backdrop-blur-md transition-[border-color,box-shadow] duration-300 supports-[backdrop-filter]:bg-white/80',
        scrolled ? 'border-black/10 shadow-[0_8px_30px_-20px_rgba(0,0,0,0.25)]' : 'border-transparent',
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="container-site flex h-[76px] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 xl:flex">
          {links.map((l) =>
            l.dropdown ? (
              <div
                key={l.to}
                ref={dropdownRef}
                className="relative"
                onMouseEnter={() => {
                  window.clearTimeout(closeTimer.current);
                  setServicesOpen(true);
                }}
                onMouseLeave={() => {
                  closeTimer.current = window.setTimeout(() => setServicesOpen(false), 140);
                }}
              >
                <div className="flex items-center">
                  <NavLink to={l.to} className={() => linkCls({ isActive: servicesActive })}>
                    {l.label}
                  </NavLink>
                  <button
                    type="button"
                    className="ml-0.5 p-1 text-graphite hover:text-ink"
                    aria-expanded={servicesOpen}
                    aria-controls="services-menu"
                    aria-label={`${servicesOpen ? 'Close' : 'Open'} services menu`}
                    onClick={() => setServicesOpen((v) => !v)}
                  >
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-300', servicesOpen && 'rotate-180')} />
                  </button>
                </div>
                <div
                  id="services-menu"
                  className={cn(
                    'absolute left-1/2 top-full w-[min(560px,90vw)] -translate-x-1/2 pt-4 transition-all duration-300',
                    servicesOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0',
                  )}
                >
                  <div className="overflow-hidden border border-black/10 bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)]">
                    <ul className="grid grid-cols-2 gap-px bg-black/5">
                      {services.map((s) => (
                        <li key={s.id} className="bg-white">
                          <Link
                            to={`/services/${s.slug}`}
                            className="group flex h-full gap-3.5 p-5 transition-colors hover:bg-mist"
                            onClick={() => setServicesOpen(false)}
                          >
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-black/10 bg-white text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                              <Icon name={s.icon} className="h-4 w-4" strokeWidth={1.6} />
                            </span>
                            <span>
                              <span className="block text-[14px] font-semibold text-ink">{s.short_title || s.title}</span>
                              <span className="mt-1 line-clamp-2 block text-[12.5px] leading-relaxed text-steel">{s.summary}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/services"
                      className="flex items-center justify-between bg-ink px-5 py-3.5 text-[13px] font-medium text-white transition-colors hover:bg-charcoal"
                      onClick={() => setServicesOpen(false)}
                    >
                      View all services <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
                {l.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-3">
          <ButtonLink to="/book-a-call" size="sm" className="hidden sm:inline-flex">
            {nav.cta}
          </ButtonLink>
          <button
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-ink xl:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

    </header>

      {/* Mobile menu — outside <header>: its backdrop-filter would trap a fixed child */}
      <div
        id="mobile-menu"
        style={{ top: menuTop }}
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-white transition-[opacity,visibility] duration-300 xl:hidden',
          mobileOpen ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        <nav aria-label="Mobile" className="container-site flex flex-col py-6">
          {links.map((l, i) =>
            l.dropdown ? (
              <div key={l.to} className="border-b border-black/10">
                <div className="flex items-center justify-between">
                  <NavLink to={l.to} className="flex-1 py-4 font-display text-2xl text-ink">
                    {l.label}
                  </NavLink>
                  <button
                    type="button"
                    className="p-3"
                    aria-expanded={mobileServicesOpen}
                    aria-label="Toggle services list"
                    onClick={() => setMobileServicesOpen((v) => !v)}
                  >
                    <ChevronDown className={cn('h-5 w-5 transition-transform', mobileServicesOpen && 'rotate-180')} />
                  </button>
                </div>
                <div className={cn('grid transition-[grid-template-rows] duration-300', mobileServicesOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <ul className="overflow-hidden">
                    {services.map((s) => (
                      <li key={s.id}>
                        <Link to={`/services/${s.slug}`} className="flex items-center gap-3 py-3 pl-1 text-[15px] text-graphite">
                          <Icon name={s.icon} className="h-4 w-4" strokeWidth={1.6} />
                          {s.short_title || s.title}
                        </Link>
                      </li>
                    ))}
                    <li className="h-3" />
                  </ul>
                </div>
              </div>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                style={{ transitionDelay: mobileOpen ? `${i * 30}ms` : '0ms' }}
                className={({ isActive }) =>
                  cn('border-b border-black/10 py-4 font-display text-2xl transition-colors', isActive ? 'text-ink' : 'text-graphite')
                }
              >
                {l.label}
              </NavLink>
            ),
          )}
          <ButtonLink to="/book-a-call" size="lg" arrow className="mt-8 w-full">
            {nav.cta}
          </ButtonLink>
        </nav>
      </div>
    </>
  );
}
