import { timeLeft, useNow } from '../../hooks/usePromotion';
import { cn } from '../../lib/utils';

/**
 * Counts down to a fixed deadline stored in the database. It is always
 * computed from `endsAt − now`, so it never resets or restarts, and it
 * renders nothing once the deadline has passed.
 *
 * The block variant is fluid: four equal columns that shrink with their
 * container (no fixed minimum widths), with short labels on very small screens.
 */
export function Countdown({ endsAt, variant = 'blocks', tone = 'dark', className }: {
  endsAt: string;
  variant?: 'blocks' | 'inline';
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const now = useNow(1000);
  const left = timeLeft(endsAt, now);
  if (!left) return null;

  const pad = (n: number) => String(n).padStart(2, '0');
  const parts = [
    { label: 'Days', short: 'Days', abbr: 'd', value: String(left.days) },
    { label: 'Hours', short: 'Hrs', abbr: 'h', value: pad(left.hours) },
    { label: 'Minutes', short: 'Min', abbr: 'm', value: pad(left.minutes) },
    { label: 'Seconds', short: 'Sec', abbr: 's', value: pad(left.seconds) },
  ];
  const summary = `${left.days} days, ${left.hours} hours and ${left.minutes} minutes remaining`;

  if (variant === 'inline') {
    return (
      <span className={cn('inline-flex items-baseline gap-1 tabular-nums', className)} role="timer" aria-label={summary}>
        {parts.map((p) => (
          <span key={p.label} aria-hidden="true">
            {p.value}
            <span className="opacity-60">{p.abbr}</span>
          </span>
        ))}
      </span>
    );
  }

  const dark = tone === 'dark';
  return (
    <div className={cn('grid w-full max-w-[24rem] grid-cols-4 gap-1.5 sm:gap-3', className)} role="timer" aria-label={summary}>
      {parts.map((p) => (
        <div
          key={p.label}
          aria-hidden="true"
          className={cn(
            'flex min-w-0 flex-col items-center px-1 py-2.5 sm:py-3',
            dark ? 'border border-white/15 bg-white/[0.04]' : 'border border-black/10 bg-white',
          )}
        >
          <span className={cn('font-display text-[1.375rem] tabular-nums leading-none sm:text-[2rem]', dark ? 'text-white' : 'text-ink')}>{p.value}</span>
          <span className={cn('mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] sm:mt-2 sm:text-[10px] sm:tracking-[0.18em]', dark ? 'text-white/60' : 'text-steel')}>
            <span className="sm:hidden">{p.short}</span>
            <span className="hidden sm:inline">{p.label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
