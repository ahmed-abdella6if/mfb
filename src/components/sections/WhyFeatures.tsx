import { Icon } from '../common/Icon';
import { Reveal } from '../common/Reveal';
import type { WhyItem } from '../../types/content';
import { cn } from '../../lib/utils';

export function WhyFeatures({ items, tone = 'light', large = false }: { items: WhyItem[]; tone?: 'light' | 'dark'; large?: boolean }) {
  const dark = tone === 'dark';
  return (
    <div className={cn('grid gap-px md:grid-cols-3', dark ? 'bg-white/10' : 'bg-black/10')}>
      {items.map((w, i) => (
        <Reveal key={w.id} delay={i * 90} className={cn('flex flex-col p-8 sm:p-10', dark ? 'bg-ink' : 'bg-white', large && 'lg:p-12')}>
          <span
            className={cn(
              'flex h-12 w-12 items-center justify-center border',
              dark ? 'border-white/15 text-white' : 'border-black/10 text-ink',
            )}
          >
            <Icon name={w.icon} className="h-5 w-5" strokeWidth={1.5} />
          </span>
          <h3 className={cn('mt-8 font-display', large ? 'text-[1.75rem]' : 'text-2xl', dark ? 'text-white' : 'text-ink')}>{w.title}</h3>
          <p className={cn('mt-4 text-[15px] leading-relaxed', dark ? 'text-white/65' : 'text-graphite')}>{w.description}</p>
        </Reveal>
      ))}
    </div>
  );
}
