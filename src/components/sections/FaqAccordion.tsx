import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import type { Faq } from '../../types/content';
import { cn } from '../../lib/utils';

export function FaqAccordion({ faqs, defaultOpen = 0 }: { faqs: Faq[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();

  return (
    <div className="border-t border-black/10">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        const btnId = `${base}-q-${i}`;
        const panelId = `${base}-a-${i}`;
        return (
          <div key={f.id} className="border-b border-black/10">
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center justify-between gap-6 py-7 text-left"
              >
                <span className="flex items-baseline gap-5">
                  <span className="hidden font-display text-sm text-accent-dark sm:inline">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[17px] font-medium text-ink transition-colors group-hover:text-graphite sm:text-lg">{f.question}</span>
                </span>
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center border transition-all duration-300',
                    isOpen ? 'rotate-45 border-ink bg-ink text-accent-light' : 'border-black/20 bg-white text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-white',
                  )}
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={cn('grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.7,.2,1)]', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
            >
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-8 text-[16px] leading-relaxed text-graphite sm:pl-10">{f.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
