import { cn } from '../../lib/utils';

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="tablist" className="inline-flex min-w-full gap-1 border-b border-black/10 sm:min-w-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={value === t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              '-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[13.5px] font-medium transition',
              value === t.id ? 'border-ink text-ink' : 'border-transparent text-steel hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
