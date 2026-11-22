import { Check, Clock, Mail, ShieldCheck } from 'lucide-react';
import { Seo } from '../components/common/Seo';
import { BookingForm } from '../components/forms/BookingForm';
import { useSiteContent } from '../hooks/useSiteContent';
import { PromoNote } from '../components/promotions/Promo';

export default function BookCall() {
  const { content } = useSiteContent();
  const copy = content.settings.content.booking;

  const expectations = [
    { icon: Mail, title: 'We confirm by email', text: 'Usually within one business day.' },
    { icon: Clock, title: '15 focused minutes', text: 'Your market, your team and your goals.' },
    { icon: ShieldCheck, title: 'A clear proposal', text: 'Tailored to your volume and needs.' },
  ];

  return (
    <>
      <Seo page="book-a-call" />
      <section className="surface-ink relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:120px_100%]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[560px] w-[560px] rounded-full bg-white/[0.05] blur-3xl" />
        <div className="container-site grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow flex animate-fade-up items-center gap-3">
                <span className="eyebrow-rule" aria-hidden="true" />
                {copy.eyebrow}
              </p>
              <h1 className="h1 mt-5 animate-fade-up text-balance text-white [animation-delay:80ms]">{copy.headline}</h1>
              <p className="lead mt-6 animate-fade-up text-white/75 [animation-delay:160ms]">{copy.description}</p>

              <ul className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:220ms]">
                {copy.trust_points.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px] font-medium text-white/90">
                    <span className="flex h-6 w-6 items-center justify-center bg-accent text-ink">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-12 hidden animate-fade-up border-t border-white/10 pt-8 [animation-delay:280ms] lg:block">
                <p className="eyebrow">What happens next</p>
                <ul className="mt-6 space-y-5">
                  {expectations.map(({ icon: I, title, text }) => (
                    <li key={title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 bg-white/[0.06] text-accent-light">
                        <I className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-[15px] font-semibold text-white">{title}</span>
                        <span className="text-[14px] text-white/65">{text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="animate-fade-up [animation-delay:200ms] lg:col-span-7">
            <PromoNote page="book_a_call" className="mb-4" />
            <BookingForm />
          </div>
        </div>
      </section>
    </>
  );
}
