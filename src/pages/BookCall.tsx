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
      <section className="relative border-b border-black/10 bg-mist">
        <div className="container-site grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow flex animate-fade-up items-center gap-3">
                <span className="h-px w-8 bg-steel/60" aria-hidden="true" />
                {copy.eyebrow}
              </p>
              <h1 className="h1 mt-5 animate-fade-up text-balance [animation-delay:80ms]">{copy.headline}</h1>
              <p className="lead mt-6 animate-fade-up [animation-delay:160ms]">{copy.description}</p>

              <ul className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:220ms]">
                {copy.trust_points.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px] font-medium text-ink">
                    <span className="flex h-6 w-6 items-center justify-center bg-ink text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-12 hidden animate-fade-up border-t border-black/10 pt-8 [animation-delay:280ms] lg:block">
                <p className="eyebrow">What happens next</p>
                <ul className="mt-6 space-y-5">
                  {expectations.map(({ icon: I, title, text }) => (
                    <li key={title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-black/15 bg-white">
                        <I className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-[15px] font-semibold text-ink">{title}</span>
                        <span className="text-[14px] text-steel">{text}</span>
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
