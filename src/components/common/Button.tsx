import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { cn, isInternal } from '../../lib/utils';

/**
 * primary        – solid ink: main action on light backgrounds
 * secondary      – white with ink outline: alternative action on light backgrounds
 * light          – solid white: main action on dark backgrounds (warms to brass on hover)
 * outline-light  – white outline: alternative action on dark backgrounds
 * accent         – brass: reserved for the highest-intent CTAs (booking, offers)
 * link           – text link with brass underline
 */
type Variant = 'primary' | 'secondary' | 'light' | 'outline-light' | 'accent' | 'link';
type Size = 'md' | 'lg' | 'sm';

const base =
  'group relative inline-flex items-center justify-center gap-2.5 font-medium tracking-[0.01em] transition-all duration-300 ' +
  'active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0 text-center leading-snug sm:whitespace-nowrap';

const variants: Record<Variant, string> = {
  primary:
    'bg-ink text-white shadow-[0_10px_24px_-12px_rgba(10,10,10,0.6)] hover:-translate-y-0.5 hover:bg-slate hover:shadow-[0_18px_34px_-14px_rgba(10,10,10,0.6)] active:bg-black active:shadow-none',
  secondary:
    'border border-ink bg-white text-ink hover:-translate-y-0.5 hover:bg-ink hover:text-white active:bg-charcoal',
  light:
    'bg-white text-ink shadow-[0_10px_30px_-14px_rgba(0,0,0,0.7)] hover:-translate-y-0.5 hover:bg-accent-light active:bg-accent',
  'outline-light':
    'border border-white/40 text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10 active:bg-white/15',
  accent:
    'bg-accent text-ink shadow-[0_12px_30px_-14px_rgba(176,141,87,0.75)] hover:-translate-y-0.5 hover:bg-accent-light active:bg-accent',
  link: 'text-ink underline decoration-accent decoration-1 underline-offset-[6px] hover:decoration-2 px-0 py-0 active:translate-y-0',
};

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2.5 text-[13px]',
  md: 'px-6 py-3.5 text-sm',
  lg: 'px-8 py-4 text-[15px]',
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

function Inner({ children, arrow }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />}
    </>
  );
}

export function ButtonLink({
  to, variant = 'primary', size = 'md', arrow, className, children, onClick,
}: CommonProps & { to: string; onClick?: () => void }) {
  const cls = cn(base, variants[variant], variant !== 'link' && sizes[size], className);
  if (isInternal(to)) {
    return (
      <Link to={to} className={cls} onClick={onClick}>
        <Inner arrow={arrow}>{children}</Inner>
      </Link>
    );
  }
  const external = /^https?:/.test(to);
  return (
    <a href={to} className={cls} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <Inner arrow={arrow}>{children}</Inner>
    </a>
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }
>(function Button({ variant = 'primary', size = 'md', arrow, loading, className, children, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref}
      className={cn(base, variants[variant], variant !== 'link' && sizes[size], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <Inner arrow={arrow && !loading}>{children}</Inner>
    </button>
  );
});
