import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Icon } from '../common/Icon';
import type { Service } from '../../types/content';
import { cn } from '../../lib/utils';

export function ServiceCard({ service, index, detailed = false }: { service: Service; index: number; detailed?: boolean }) {
  return (
    <Link
      to={`/services/${service.slug}`}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden bg-white p-8 transition-colors duration-500 hover:bg-ink sm:p-10',
      )}
    >
      <div className="flex items-start justify-between">
        <span className="flex h-14 w-14 items-center justify-center border border-black/10 text-ink transition-colors duration-500 group-hover:border-white/20 group-hover:text-white">
          <Icon name={service.icon} className="h-6 w-6" strokeWidth={1.4} />
        </span>
        <span className="font-display text-sm text-steel transition-colors duration-500 group-hover:text-white/40">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-10 font-display text-[1.6rem] leading-tight text-ink transition-colors duration-500 group-hover:text-white">
        {service.title}
      </h3>
      <p className="mt-4 text-[15px] leading-relaxed text-graphite transition-colors duration-500 group-hover:text-white/70">
        {service.summary}
      </p>
      {detailed && service.features.length > 0 && (
        <ul className="mt-6 space-y-2 border-t border-black/10 pt-6 text-[14px] text-graphite transition-colors duration-500 group-hover:border-white/10 group-hover:text-white/70">
          {service.features.slice(0, 4).map((f) => (
            <li key={f} className="flex items-center gap-2.5">
              <span className="h-1 w-1 bg-current" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      )}
      <span className="mt-auto flex items-center gap-2 pt-10 text-[13px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors duration-500 group-hover:text-white">
        Learn more
        <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
