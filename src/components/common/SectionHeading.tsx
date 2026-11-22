import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Reveal } from './Reveal';

export function SectionHeading({
  eyebrow, title, description, align = 'left', tone = 'dark', action, as: H = 'h2', className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  tone?: 'dark' | 'light';
  action?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}) {
  const light = tone === 'light';
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-8',
        align === 'center' ? 'mx-auto max-w-3xl items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between',
        className,
      )}
    >
      <div className={cn(align === 'left' && 'max-w-2xl')}>
        {eyebrow && (
          <p className={cn('eyebrow flex items-center gap-3', align === 'center' && 'justify-center', light && 'text-accent-light')}>
            <span className="eyebrow-rule" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <H className={cn('h2 mt-4 text-balance', light && 'text-white')}>{title}</H>
        {description && <p className={cn('lead mt-5 text-pretty', light && 'text-white/70')}>{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
