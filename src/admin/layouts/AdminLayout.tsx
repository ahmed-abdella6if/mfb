import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3, Briefcase, ExternalLink, FileText, HelpCircle, LayoutDashboard, ListOrdered, LogOut, Megaphone, Menu, Package,
  PanelsTopLeft, Settings, Sparkles, Users, X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';
import { unreadCount } from '../services/adminApi';
import { supabase } from '../../lib/supabase';

type NavItem = { to: string; label: string; icon: typeof Users; end?: boolean; badge?: boolean };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Dashboard', items: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/leads', label: 'Leads', icon: Users, badge: true },
  ] },
  { group: 'Website content', items: [
    { to: '/admin/content', label: 'Hero & Page Copy', icon: PanelsTopLeft },
    { to: '/admin/services', label: 'Services', icon: Briefcase },
    { to: '/admin/packages', label: 'Packages', icon: Package },
    { to: '/admin/how-it-works', label: 'How It Works', icon: ListOrdered },
    { to: '/admin/why-choose-us', label: 'Why Choose Us', icon: Sparkles },
    { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
    { to: '/admin/promotions', label: 'Promotional Campaigns', icon: Megaphone },
  ] },
  { group: 'Configuration', items: [
    { to: '/admin/settings', label: 'Website Settings', icon: Settings },
    { to: '/admin/privacy-policy', label: 'Privacy Policy', icon: FileText },
  ] },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  // Live "new lead" indicator.
  useEffect(() => {
    let alive = true;
    const refresh = () => unreadCount().then((n) => alive && setUnread(n)).catch(() => {});
    refresh();
    const channel = supabase
      .channel('admin-leads')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, refresh)
      .subscribe();
    const t = window.setInterval(refresh, 60_000);
    window.addEventListener('mfb:leads-changed', refresh);
    return () => {
      alive = false;
      window.clearInterval(t);
      window.removeEventListener('mfb:leads-changed', refresh);
      void supabase.removeChannel(channel);
    };
  }, []);

  const logout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin" className="flex items-baseline gap-2">
          <span className="font-display text-lg font-bold text-white">M.F.B LLC</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Admin</span>
        </Link>
        <button className="text-white/70 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6" aria-label="Admin">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="px-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/35">{g.group}</p>
            <ul className="mt-2 space-y-0.5">
              {g.items.map(({ to, label, icon: I, end, badge }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-[13.5px] font-medium transition',
                        isActive ? 'bg-white text-ink' : 'text-white/70 hover:bg-white/[0.07] hover:text-white',
                      )
                    }
                  >
                    <I className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                    <span className="flex-1">{label}</span>
                    {badge && unread > 0 && (
                      <span className="min-w-[20px] rounded-full bg-white px-1.5 text-center text-[11px] font-semibold text-ink ring-1 ring-black/10">
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-[13.5px] text-white/70 transition hover:bg-white/[0.07] hover:text-white"
        >
          <ExternalLink className="h-4 w-4" strokeWidth={1.8} /> View website
        </a>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13.5px] text-white/70 transition hover:bg-white/[0.07] hover:text-white"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.8} /> Logout
        </button>
        <div className="mt-3 flex items-center gap-3 rounded-md bg-white/[0.05] px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-semibold uppercase text-ink">
            {(profile?.full_name || profile?.email || '?').slice(0, 1)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12.5px] font-medium text-white">{profile?.full_name || 'Administrator'}</span>
            <span className="block truncate text-[11.5px] text-white/45">{profile?.email}</span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-charcoal">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', open ? 'visible' : 'invisible')}>
        <div className={cn('absolute inset-0 bg-ink/50 transition-opacity', open ? 'opacity-100' : 'opacity-0')} onClick={() => setOpen(false)} />
        <aside className={cn('absolute inset-y-0 left-0 w-72 bg-ink transition-transform duration-300', open ? 'translate-x-0' : '-translate-x-full')}>
          {sidebar}
        </aside>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-black/10 bg-white/90 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open navigation" className="-ml-1 p-1.5">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-bold text-ink">M.F.B LLC</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-steel">Admin</span>
          {unread > 0 && (
            <Link to="/admin/leads?unread=1" className="ml-auto flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-[11.5px] font-medium text-white">
              <BarChart3 className="h-3 w-3" /> {unread} new
            </Link>
          )}
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
