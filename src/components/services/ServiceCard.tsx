import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Icon } from '../common/Icon';
import type { Service } from '../../types/content';

/** Light card that deepens to charcoal on hover, with a brass top rule. */
export function ServiceCard({ service, index, detailed = false }: { service: Service; index: number; detailed?: boolean }) {
  return (
    <Link
      to={`/services/${service.slug}`}
      className="group relative flex h-full flex-col overflow-hidden bg-white p-8 transition-colors duration-500 hover:bg-charcoal sm:p-10"
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
      <div className="flex items-start justify-between">
        <span className="icon-tile h-14 w-14 group-hover:bg-white/[0.08]">
          <Icon name={service.icon} className="h-6 w-6" strokeWidth={1.5} />
        </span>
        <span className="font-display text-sm text-steel transition-colors duration-500 group-hover:text-white/60">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-10 font-display text-[1.6rem] leading-tight text-ink transition-colors duration-500 group-hover:text-white">
        {service.title}
      </h3>
      <p className="mt-4 text-[15px] leading-relaxed text-graphite transition-colors duration-500 group-hover:text-white/75">
        {service.summary}
      </p>
      {detailed && service.features.length > 0 && (
        <ul className="mt-6 space-y-2 border-t border-black/10 pt-6 text-[14px] text-graphite transition-colors duration-500 group-hover:border-white/10 group-hover:text-white/75">
          {service.features.slice(0, 4).map((f) => (
            <li key={f} className="flex items-center gap-2.5">
              <span className="h-1 w-1 bg-accent" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      )}
      <span className="mt-auto flex items-center gap-2 pt-10 text-[13px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors duration-500 group-hover:text-accent-light">
        Learn more
        <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
