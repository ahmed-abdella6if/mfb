import { Link } from 'react-router-dom';
import { useSettings } from '../../hooks/useSiteContent';
import { cn } from '../../lib/utils';

/**
 * Brand mark. Shows the uploaded logo (Website Settings → Logo) when one is
 * set, otherwise the temporary text identity. Swap the logo without touching
 * any layout code.
 */
export function Logo({ tone = 'dark', className, onClick }: { tone?: 'dark' | 'light'; className?: string; onClick?: () => void }) {
  const { company_name, logo_url } = useSettings();
  return (
    <Link to="/" onClick={onClick} className={cn('inline-flex items-center', className)} aria-label={`${company_name} — home`}>
      {logo_url ? (
        <img src={logo_url} alt={company_name} className={cn('h-9 w-auto', tone === 'light' && 'brightness-0 invert')} />
      ) : (
        <span className="flex items-baseline gap-2.5">
          <span className={cn('whitespace-nowrap font-display text-[1.45rem] font-bold leading-none tracking-[0.02em]', tone === 'light' ? 'text-white' : 'text-ink')}>
            {company_name}
          </span>
          <span
            className={cn(
              'hidden whitespace-nowrap border-l pl-2.5 text-[9.5px] font-semibold uppercase leading-none tracking-[0.22em] sm:inline',
              tone === 'light' ? 'border-white/25 text-white/60' : 'border-black/15 text-steel',
            )}
          >
            Business Solution
          </span>
        </span>
      )}
    </Link>
  );
}
