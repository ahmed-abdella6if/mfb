import { useState } from 'react';
import { formatDate } from '../../lib/utils';

/** Daily leads, last 30 days — accessible SVG column chart. */
export function DailyChart({ data }: { data: { day: string; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  const W = 600;
  const H = 180;
  const gap = 3;
  const bw = data.length ? (W - gap * (data.length - 1)) / data.length : 0;
  const ticks = [0, Math.ceil(max / 2), max].filter((v, i, a) => a.indexOf(v) === i);

  if (!data.length) return <p className="py-10 text-center text-sm text-steel">No data yet.</p>;

  const active = hover !== null ? data[hover] : null;

  return (
    <figure>
      <div className="mb-3 flex items-baseline justify-between text-[12.5px] text-steel">
        <span>{active ? formatDate(active.day, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Last 30 days'}</span>
        <span className="font-medium text-ink">
          {active ? `${active.count} lead${active.count === 1 ? '' : 's'}` : `${total} total`}
        </span>
      </div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H + 20}`} className="h-auto w-full" role="img" aria-label={`Leads per day over the last 30 days, ${total} in total`}>
          {ticks.map((t) => {
            const y = H - (t / max) * H;
            return (
              <g key={t}>
                <line x1={0} x2={W} y1={y} y2={y} stroke="#0A0A0A" strokeOpacity={t === 0 ? 0.15 : 0.06} />
                <text x={W} y={y - 4} textAnchor="end" fontSize="10" fill="#777777">
                  {t}
                </text>
              </g>
            );
          })}
          {data.map((d, i) => {
            const h = d.count ? Math.max(3, (d.count / max) * (H - 14)) : 0;
            return (
              <g key={d.day} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={i * (bw + gap)} y={0} width={bw} height={H} fill="transparent" />
                <rect
                  x={i * (bw + gap)}
                  y={H - h}
                  width={bw}
                  height={h}
                  rx={1.5}
                  fill="#0A0A0A"
                  fillOpacity={hover === null || hover === i ? 0.9 : 0.25}
                  className="transition-[fill-opacity]"
                />
              </g>
            );
          })}
          {[0, Math.floor(data.length / 2), data.length - 1].map((i) => (
            <text key={i} x={i * (bw + gap) + bw / 2} y={H + 15} fontSize="10" fill="#777777" textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>
              {formatDate(data[i].day, { month: 'short', day: 'numeric' })}
            </text>
          ))}
        </svg>
      </div>
      <figcaption className="sr-only">
        {data.map((d) => `${d.day}: ${d.count}`).join(', ')}
      </figcaption>
    </figure>
  );
}

/** Horizontal bar list (status funnel, leads by service). */
export function BarList({ items, total }: { items: { label: string; value: number }[]; total?: number }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const sum = total ?? items.reduce((s, i) => s + i.value, 0);
  if (!items.length) return <p className="py-6 text-center text-sm text-steel">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-charcoal">{it.label}</span>
            <span className="shrink-0 tabular-nums text-steel">
              <span className="font-medium text-ink">{it.value}</span>
              {sum > 0 && <span className="ml-1.5">{Math.round((it.value / sum) * 100)}%</span>}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
            <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${(it.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
