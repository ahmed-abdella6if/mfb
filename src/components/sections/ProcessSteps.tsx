import { Reveal } from '../common/Reveal';
import type { ProcessStep } from '../../types/content';
import { cn } from '../../lib/utils';

/** Numbered four-step process. `variant="timeline"` is the detailed layout for /how-it-works. */
export function ProcessSteps({ steps, variant = 'grid' }: { steps: ProcessStep[]; variant?: 'grid' | 'timeline' }) {
  if (variant === 'timeline') {
    return (
      <ol className="relative">
        <span aria-hidden="true" className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-accent/70 via-black/15 to-transparent sm:left-[35px]" />
        {steps.map((s, i) => (
          <Reveal as="li" key={s.id} delay={i * 80} className="relative flex gap-6 pb-14 last:pb-0 sm:gap-10">
            <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center bg-ink font-display text-lg text-accent-light shadow-card sm:h-[72px] sm:w-[72px] sm:text-2xl">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="pt-2 sm:pt-4">
              <p className="eyebrow text-accent-dark">Step {i + 1}</p>
              <h3 className="mt-2 font-display text-2xl text-ink sm:text-[1.9rem]">{s.title}</h3>
              <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-graphite">{s.description}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    );
  }

  return (
    <ol className={cn('grid gap-px bg-black/[0.12] sm:grid-cols-2', steps.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
      {steps.map((s, i) => (
        <Reveal as="li" key={s.id} delay={i * 80} className="group relative bg-white p-8 transition-colors duration-500 hover:bg-charcoal sm:p-10">
          <span className="font-display text-5xl text-accent transition-colors duration-500 group-hover:text-accent-light">
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className="mt-8 text-lg font-semibold text-ink transition-colors duration-500 group-hover:text-white">{s.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-graphite transition-colors duration-500 group-hover:text-white/75">{s.description}</p>
        </Reveal>
      ))}
    </ol>
  );
}
