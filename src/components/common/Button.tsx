import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { cn, isInternal } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'light' | 'outline-light' | 'link';
type Size = 'md' | 'lg' | 'sm';

const base =
  'group relative inline-flex items-center justify-center gap-2.5 font-medium tracking-[0.01em] transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap';

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-graphite active:bg-charcoal shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]',
  secondary: 'border border-ink/80 text-ink hover:bg-ink hover:text-white',
  light: 'bg-white text-ink hover:bg-mist',
  'outline-light': 'border border-white/40 text-white hover:border-white hover:bg-white hover:text-ink',
  link: 'text-ink underline-offset-[6px] hover:underline px-0 py-0',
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
      {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />}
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
