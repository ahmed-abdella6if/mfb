import { ButtonLink } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { useSiteContent } from '../../hooks/useSiteContent';

/** Closing call-to-action band shared by every public page. */
export function CtaSection({ headline, description, label }: { headline?: string; description?: string; label?: string }) {
  const { content } = useSiteContent();
  const cta = content.settings.content.final_cta;
  const image = content.settings.images.cta;

  return (
    <section className="dark-surface relative isolate overflow-hidden bg-ink text-white">
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="img-mono absolute inset-0 -z-10 h-full w-full object-cover opacity-25"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/90 to-ink/60" />
      <div className="container-site py-20 sm:py-28">
        <Reveal className="flex flex-col items-start gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3 text-white/55">
              <span className="h-px w-8 bg-white/40" aria-hidden="true" /> Free 15-minute consultation
            </p>
            <h2 className="h2 mt-5 text-balance text-white">{headline ?? cta.headline}</h2>
            {(description ?? cta.description) && (
              <p className="lead mt-5 text-white/65">{description ?? cta.description}</p>
            )}
          </div>
          <ButtonLink to={cta.cta_href || '/book-a-call'} variant="light" size="lg" arrow>
            {label ?? cta.cta_label}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
