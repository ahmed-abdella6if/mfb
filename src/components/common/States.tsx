import { AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-steel', className)} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="font-display text-xl font-bold tracking-wide text-ink">M.F.B</span>
        <span className="h-px w-16 overflow-hidden bg-black/10">
          <span className="block h-full w-1/2 animate-[fade-in_1s_ease-in-out_infinite_alternate] bg-ink" />
        </span>
        <span className="sr-only">{label}…</span>
      </div>
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong', message, onRetry, className,
}: { title?: string; message?: string; onRetry?: () => void; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-16 text-center', className)} role="alert">
      <AlertTriangle className="h-7 w-7 text-graphite" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {message && <p className="max-w-md text-sm text-steel">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      )}
    </div>
  );
}
