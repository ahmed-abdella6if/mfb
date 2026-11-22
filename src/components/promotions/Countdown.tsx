import { timeLeft, useNow } from '../../hooks/usePromotion';
import { cn } from '../../lib/utils';

/**
 * Counts down to a fixed deadline stored in the database. It is always
 * computed from `endsAt − now`, so it never resets or restarts, and it
 * renders nothing once the deadline has passed.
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
    { label: 'Days', short: 'd', value: String(left.days) },
    { label: 'Hours', short: 'h', value: pad(left.hours) },
    { label: 'Minutes', short: 'm', value: pad(left.minutes) },
    { label: 'Seconds', short: 's', value: pad(left.seconds) },
  ];
  const summary = `${left.days} days, ${left.hours} hours and ${left.minutes} minutes remaining`;

  if (variant === 'inline') {
    return (
      <span className={cn('inline-flex items-baseline gap-1 tabular-nums', className)} role="timer" aria-label={summary}>
        {parts.map((p) => (
          <span key={p.label} aria-hidden="true">
            {p.value}
            <span className="opacity-60">{p.short}</span>
          </span>
        ))}
      </span>
    );
  }

  const dark = tone === 'dark';
  return (
    <div className={cn('flex gap-2 sm:gap-3', className)} role="timer" aria-label={summary}>
      {parts.map((p) => (
        <div
          key={p.label}
          aria-hidden="true"
          className={cn('flex min-w-[64px] flex-col items-center border px-3 py-3 sm:min-w-[76px]', dark ? 'border-white/15 bg-white/[0.04]' : 'border-black/10 bg-white')}
        >
          <span className={cn('font-display text-2xl tabular-nums leading-none sm:text-[2rem]', dark ? 'text-white' : 'text-ink')}>{p.value}</span>
          <span className={cn('mt-2 text-[10px] font-semibold uppercase tracking-[0.18em]', dark ? 'text-white/45' : 'text-steel')}>{p.label}</span>
        </div>
      ))}
    </div>
  );
}
