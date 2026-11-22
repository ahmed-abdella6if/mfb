import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarCheck, CheckCircle2, Inbox, PhoneOutgoing, Star, UserCheck, Users } from 'lucide-react';
import { Card, EmptyState, ErrorBox, PageHeader, Skeleton, StatusBadge } from '../components/ui';
import { BarList, DailyChart } from '../components/Charts';
import { getStats, listLeads, recentActivity } from '../services/adminApi';
import { LEAD_STATUSES, type Lead, type LeadActivity, type LeadStats } from '../../types/lead';
import { cn, errorMessage, formatDateTime, timeAgo } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';

export default function Overview() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [recent, setRecent] = useState<Lead[]>([]);
  const [activity, setActivity] = useState<LeadActivity[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, r, a] = await Promise.all([getStats(), listLeads({ sort: 'newest' }, 0, 6), recentActivity(10)]);
      setStats(s);
      setRecent(r.rows);
      setActivity(a);
    } catch (e) {
      setError(errorMessage(e, 'Could not load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cards = [
    { label: 'Total Leads', value: stats?.total, icon: Users, to: '/admin/leads' },
    { label: 'New Leads', value: stats?.new, icon: Inbox, to: '/admin/leads?status=new', highlight: true },
    { label: 'Contacted', value: stats?.contacted, icon: PhoneOutgoing, to: '/admin/leads?status=contacted' },
    { label: 'Qualified', value: stats?.qualified, icon: UserCheck, to: '/admin/leads?status=qualified' },
    { label: 'Calls Scheduled', value: stats?.call_scheduled, icon: CalendarCheck, to: '/admin/leads?status=call_scheduled' },
    { label: 'Converted', value: stats?.converted, icon: CheckCircle2, to: '/admin/leads?status=converted' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const conversion = stats && stats.total ? Math.round((stats.converted / stats.total) * 100) : 0;

  return (
    <>
      <PageHeader
        title={`${greeting}${profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}`}
        description="Here's what's happening with your booking requests."
        actions={
          <Link to="/admin/leads" className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white transition hover:bg-graphite">
            View all leads <ArrowUpRight className="h-4 w-4" />
          </Link>
        }
      />

      {error && (
        <div className="mb-6">
          <ErrorBox message={error} onRetry={load} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {cards.map(({ label, value, icon: I, to, highlight }) => (
          <Link
            key={label}
            to={to}
            className={cn(
              'group rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-lg',
              highlight ? 'border-ink bg-ink text-white' : 'border-black/10 bg-white',
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn('text-[12.5px] font-medium', highlight ? 'text-white/70' : 'text-steel')}>{label}</span>
              <I className={cn('h-4 w-4', highlight ? 'text-white/60' : 'text-steel')} strokeWidth={1.8} />
            </div>
            {loading && !stats ? (
              <Skeleton className={cn('mt-3 h-8 w-12', highlight && 'bg-white/20')} />
            ) : (
              <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{value ?? 0}</p>
            )}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card
          title="Leads over time"
          description={stats ? `${stats.last_30_days} in the last 30 days · ${conversion}% converted overall` : undefined}
          className="xl:col-span-2"
        >
          {stats ? <DailyChart data={stats.daily} /> : <Skeleton className="h-48 w-full" />}
        </Card>
        <Card title="Pipeline by status">
          {stats ? (
            <BarList items={LEAD_STATUSES.map((s) => ({ label: s.label, value: (stats[s.value] as number) ?? 0 }))} total={stats.total} />
          ) : (
            <Skeleton className="h-48 w-full" />
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card
          title="Recent leads"
          className="xl:col-span-2"
          bodyClassName="p-0"
          actions={
            <Link to="/admin/leads" className="text-[13px] font-medium text-ink underline-offset-4 hover:underline">
              View all
            </Link>
          }
        >
          {loading && !recent.length ? (
            <div className="space-y-2 p-5">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <EmptyState title="No leads yet" description="Booking requests from the website will appear here." />
          ) : (
            <ul className="divide-y divide-black/[0.06]">
              {recent.map((l) => (
                <li key={l.id}>
                  <Link to={`/admin/leads/${l.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-mist/70">
                    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mist text-[13px] font-semibold uppercase text-ink">
                      {l.full_name.slice(0, 1)}
                      {!l.is_read && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-ink ring-2 ring-white" aria-label="Unread" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                        <span className="truncate">{l.full_name}</span>
                        {l.is_important && <Star className="h-3.5 w-3.5 shrink-0 fill-ink text-ink" aria-label="Important" />}
                      </span>
                      <span className="block truncate text-[12.5px] text-steel">
                        {[l.company, l.service_interest].filter(Boolean).join(' · ') || l.email}
                      </span>
                    </span>
                    <span className="hidden text-[12px] text-steel sm:block">{timeAgo(l.created_at)}</span>
                    <StatusBadge status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Leads by service">
            {stats ? (
              <BarList
                items={Object.entries(stats.by_service)
                  .map(([label, value]) => ({ label, value }))
                  .sort((a, b) => b.value - a.value)}
              />
            ) : (
              <Skeleton className="h-32 w-full" />
            )}
          </Card>
          <Card title="Recent activity" bodyClassName="p-0">
            {activity.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-steel">{loading ? 'Loading…' : 'No activity yet.'}</p>
            ) : (
              <ol className="max-h-[380px] divide-y divide-black/[0.06] overflow-y-auto">
                {activity.map((a) => (
                  <li key={a.id} className="px-5 py-3">
                    <Link to={`/admin/leads/${a.lead_id}`} className="block text-[13px] leading-snug text-charcoal hover:underline">
                      <span className="font-medium text-ink">{a.lead?.full_name ?? 'Lead'}</span> — {a.summary}
                    </Link>
                    <span className="mt-0.5 block text-[11.5px] text-steel" title={formatDateTime(a.created_at)}>
                      {timeAgo(a.created_at)}
                      {a.actor ? ` · ${a.actor.full_name || a.actor.email}` : ''}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
