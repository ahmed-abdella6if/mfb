import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, Search, Star, X } from 'lucide-react';
import { Btn, Card, EmptyState, ErrorBox, LoadingRows, PageHeader, StatusBadge } from '../components/ui';
import { downloadFile, fetchAllLeads, leadsToCsv, listLeads, type LeadFilters } from '../services/adminApi';
import { LEAD_STATUSES, SERVICE_OPTIONS, type Lead, type LeadStatus } from '../../types/lead';
import { cn, errorMessage, formatDate, todayISO } from '../../lib/utils';
import { useToast } from '../../components/common/Toast';

const PAGE_SIZE = 20;

export default function Leads() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const filters: LeadFilters = useMemo(
    () => ({
      search: params.get('q') ?? '',
      status: (params.get('status') as LeadStatus | null) ?? '',
      service: params.get('service') ?? '',
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
      important: params.get('important') === '1',
      unread: params.get('unread') === '1',
      sort: params.get('sort') === 'oldest' ? 'oldest' : 'newest',
    }),
    [params],
  );
  const page = Math.max(0, Number(params.get('page') ?? '0') || 0);

  const [search, setSearch] = useState(filters.search ?? '');
  const [rows, setRows] = useState<Lead[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const update = useCallback(
    (patch: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(params);
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === '') next.delete(k);
        else next.set(k, v);
      }
      if (resetPage) next.delete('page');
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  // Debounced search box → URL
  useEffect(() => {
    const t = setTimeout(() => {
      if ((filters.search ?? '') !== search) update({ q: search || null });
    }, 300);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listLeads(filters, page, PAGE_SIZE);
      setRows(res.rows);
      setCount(res.count);
    } catch (e) {
      setError(errorMessage(e, 'Could not load leads.'));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function exportCsv() {
    setExporting(true);
    try {
      const all = await fetchAllLeads(filters);
      if (!all.length) {
        toast.info('There are no leads matching these filters to export.');
        return;
      }
      downloadFile(`mfb-leads-${todayISO()}.csv`, leadsToCsv(all));
      toast.success(`Exported ${all.length} lead${all.length === 1 ? '' : 's'}.`);
    } catch (e) {
      toast.error(errorMessage(e, 'Export failed.'));
    } finally {
      setExporting(false);
    }
  }

  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const hasFilters = !!(filters.search || filters.status || filters.service || filters.from || filters.to || filters.important || filters.unread);

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every booking request submitted on the website."
        actions={
          <Btn variant="secondary" icon={<Download className="h-4 w-4" />} onClick={exportCsv} loading={exporting}>
            Export CSV
          </Btn>
        }
      />

      <Card bodyClassName="p-0">
        {/* Filters */}
        <div className="grid gap-2 border-b border-black/10 p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(5,1fr)]">
          <label className="relative sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Search leads</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input className="adm-input pl-9" placeholder="Search name, email or company" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <select className="adm-input" aria-label="Filter by status" value={filters.status} onChange={(e) => update({ status: e.target.value || null })}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <select className="adm-input" aria-label="Filter by service" value={filters.service} onChange={(e) => update({ service: e.target.value || null })}>
            <option value="">All services</option>
            {SERVICE_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
            <option value="__none">Not specified</option>
          </select>
          <input type="date" className="adm-input" aria-label="Submitted from" value={filters.from} max={filters.to || undefined} onChange={(e) => update({ from: e.target.value || null })} />
          <input type="date" className="adm-input" aria-label="Submitted to" value={filters.to} min={filters.from || undefined} onChange={(e) => update({ to: e.target.value || null })} />
          <select className="adm-input" aria-label="Sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value === 'oldest' ? 'oldest' : null })}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-black/10 px-4 py-2.5 text-[13px]">
          <FilterChip active={!!filters.unread} onClick={() => update({ unread: filters.unread ? null : '1' })}>
            Unread only
          </FilterChip>
          <FilterChip active={!!filters.important} onClick={() => update({ important: filters.important ? null : '1' })}>
            <Star className="h-3 w-3" /> Important
          </FilterChip>
          {hasFilters && (
            <button
              className="ml-1 inline-flex items-center gap-1 text-steel hover:text-ink"
              onClick={() => {
                setSearch('');
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
          <span className="ml-auto text-steel">
            {count} lead{count === 1 ? '' : 's'}
          </span>
        </div>

        {error ? (
          <div className="p-4">
            <ErrorBox message={error} onRetry={load} />
          </div>
        ) : loading && !rows.length ? (
          <LoadingRows rows={8} />
        ) : rows.length === 0 ? (
          <EmptyState
            title={hasFilters ? 'No leads match these filters' : 'No leads yet'}
            description={hasFilters ? 'Try adjusting or clearing the filters.' : 'Booking requests from the website will appear here.'}
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className={cn('hidden overflow-x-auto lg:block', loading && 'opacity-60')}>
              <table className="w-full min-w-[1100px] text-left text-[13px]">
                <thead className="bg-mist/60 text-[11.5px] uppercase tracking-wide text-steel">
                  <tr>
                    {['Full Name', 'Email', 'Phone', 'Company', 'Interested Service', 'Team Size', 'Preferred Date', 'Preferred Time', 'Time Zone', 'Submitted', 'Status'].map((h) => (
                      <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {rows.map((l) => (
                    <tr
                      key={l.id}
                      onClick={() => navigate(`/admin/leads/${l.id}`)}
                      className={cn('cursor-pointer transition hover:bg-mist/70', !l.is_read && 'bg-black/[0.015]')}
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        <Link to={`/admin/leads/${l.id}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-2 font-medium text-ink hover:underline">
                          {!l.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-ink" aria-label="New" />}
                          {l.full_name}
                          {l.is_important && <Star className="h-3.5 w-3.5 fill-ink text-ink" aria-label="Important" />}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-graphite">{l.email}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{l.phone || '—'}</td>
                      <td className="px-4 py-3 text-graphite">{l.company || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{l.service_interest || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{l.team_size || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{formatDate(l.preferred_date)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{l.preferred_time || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{l.time_zone || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-graphite">{formatDate(l.created_at, { dateStyle: 'medium' })}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={l.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-black/[0.06] lg:hidden">
              {rows.map((l) => (
                <li key={l.id}>
                  <Link to={`/admin/leads/${l.id}`} className="block px-4 py-4 transition hover:bg-mist/70">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-medium text-ink">
                        {!l.is_read && <span className="h-2 w-2 rounded-full bg-ink" aria-label="New" />}
                        {l.full_name}
                        {l.is_important && <Star className="h-3.5 w-3.5 fill-ink text-ink" aria-label="Important" />}
                      </span>
                      <StatusBadge status={l.status} />
                    </div>
                    <p className="mt-1 truncate text-[12.5px] text-steel">{l.email}</p>
                    <p className="mt-1 text-[12.5px] text-graphite">
                      {[l.service_interest, l.company, formatDate(l.created_at)].filter(Boolean).join(' · ')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Pagination */}
            <nav className="flex items-center justify-between border-t border-black/10 px-4 py-3 text-[13px]" aria-label="Pagination">
              <span className="text-steel">
                Page {page + 1} of {pages}
              </span>
              <div className="flex gap-1.5">
                <Btn variant="secondary" size="sm" disabled={page === 0} onClick={() => update({ page: page - 1 ? String(page - 1) : null }, false)} icon={<ChevronLeft className="h-4 w-4" />}>
                  Previous
                </Btn>
                <Btn variant="secondary" size="sm" disabled={page + 1 >= pages} onClick={() => update({ page: String(page + 1) }, false)}>
                  Next <ChevronRight className="h-4 w-4" />
                </Btn>
              </div>
            </nav>
          </>
        )}
      </Card>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium transition',
        active ? 'border-ink bg-ink text-white' : 'border-black/15 text-graphite hover:border-black/30',
      )}
    >
      {children}
    </button>
  );
}
