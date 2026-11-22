import { Icon } from '../common/Icon';
import { Reveal } from '../common/Reveal';
import type { WhyItem } from '../../types/content';
import { cn } from '../../lib/utils';

/** Three-up feature cards. `dark` renders raised slate cards for charcoal/ink sections. */
export function WhyFeatures({ items, tone = 'light', large = false }: { items: WhyItem[]; tone?: 'light' | 'dark'; large?: boolean }) {
  const dark = tone === 'dark';
  return (
    <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
      {items.map((w, i) => (
        <Reveal key={w.id} delay={i * 90} className="h-full">
          <div className={cn('group relative flex h-full flex-col p-8 sm:p-10', dark ? 'card-dark card-dark-hover' : 'card-light card-light-hover', large && 'lg:p-12')}>
            <span aria-hidden="true" className="absolute left-8 top-0 h-[3px] w-10 bg-accent sm:left-10" />
            <span className="icon-tile h-12 w-12">
              <Icon name={w.icon} className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <h3 className={cn('mt-8 font-display', large ? 'text-[1.75rem]' : 'text-2xl', dark ? 'text-white' : 'text-ink')}>{w.title}</h3>
            <p className={cn('mt-4 text-[15px] leading-relaxed', dark ? 'text-white/75' : 'text-graphite')}>{w.description}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
