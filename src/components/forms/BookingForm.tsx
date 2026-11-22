import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { useSiteContent } from '../../hooks/useSiteContent';
import { submitBooking, BookingError } from '../../services/booking';
import { SERVICE_OPTIONS, TEAM_SIZE_OPTIONS, TIME_OPTIONS, TIME_ZONE_OPTIONS, type BookingPayload } from '../../types/lead';
import { EMAIL_RE, todayISO, uuid } from '../../lib/utils';
import { useActivePromotion } from '../../hooks/usePromotion';

type Values = Omit<BookingPayload, 'client_submission_id' | 'page_url'>;
type Errors = Partial<Record<keyof Values | 'form', string>>;

const empty: Values = {
  full_name: '', email: '', phone: '', company: '', service_interest: '', team_size: '',
  preferred_date: '', preferred_time: '', time_zone: '', message: '', consent: false, website: '',
};

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.full_name.trim().length < 2) e.full_name = 'Please enter your full name.';
  if (!v.email.trim()) e.email = 'Please enter your work email.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (v.phone.trim() && !/^[0-9+().\-\s x]{7,40}$/i.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.';
  if (v.preferred_date && v.preferred_date < todayISO()) e.preferred_date = 'Please choose today or a future date.';
  if (v.message.length > 5000) e.message = 'Please keep this under 5,000 characters.';
  if (!v.consent) e.consent = 'Please agree to be contacted so we can respond to your request.';
  return e;
}

/** Maps the ?service= query (e.g. from a service page) to a dropdown option. */
function initialService(param: string | null) {
  if (!param) return '';
  const map: Record<string, string> = {
    'virtual-assistant': 'Virtual Assistant', acquisition: 'Acquisition', enterprise: 'Enterprise',
    'cold-calling': 'Cold Calling', 'lead-generation': 'Lead Generation', 'customer-service': 'Customer Service',
  };
  return map[param] ?? ((SERVICE_OPTIONS as readonly string[]).includes(param) ? param : '');
}

export function BookingForm() {
  const { content } = useSiteContent();
  const copy = content.settings.content.booking;
  const [params] = useSearchParams();
  const promo = useActivePromotion();
  // Attribute the request to a live campaign when the visitor came from its CTA (?offer=slug).
  const campaign = promo && params.get('offer') === promo.slug ? promo.slug : undefined;

  const [values, setValues] = useState<Values>(() => ({ ...empty, service_interest: initialService(params.get('service')) }));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const submissionId = useRef(uuid());
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (inFlight.current) return; // prevent duplicate submissions
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    inFlight.current = true;
    setStatus('submitting');
    setServerError('');
    try {
      await submitBooking({
        ...values,
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        client_submission_id: submissionId.current,
        page_url: window.location.href,
        campaign,
      });
      setStatus('success');
      window.scrollTo({ top: (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 120, behavior: 'smooth' });
    } catch (err) {
      const be = err instanceof BookingError ? err : new BookingError('We could not submit your request. Please try again.');
      if (be.fields) setErrors(be.fields as Errors);
      setServerError(be.message);
      setStatus('error');
    } finally {
      inFlight.current = false;
    }
  }

  function reset() {
    submissionId.current = uuid();
    setValues(empty);
    setErrors({});
    setStatus('idle');
  }

  if (status === 'success') {
    return (
      <div className="animate-fade-up border-t-[3px] border-accent bg-white p-8 shadow-deep sm:p-12" role="status" aria-live="polite">
        <span className="flex h-14 w-14 items-center justify-center bg-ink text-white">
          <CheckCircle2 className="h-7 w-7" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <h2 className="mt-8 font-display text-3xl text-ink">{copy.success_title}</h2>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-graphite">{copy.success_message}</p>
        <dl className="mt-8 grid gap-4 border-t border-black/10 pt-8 text-[14px] sm:grid-cols-2">
          <div>
            <dt className="text-steel">Name</dt>
            <dd className="mt-1 font-medium text-ink">{values.full_name}</dd>
          </div>
          <div>
            <dt className="text-steel">We'll reply to</dt>
            <dd className="mt-1 break-all font-medium text-ink">{values.email}</dd>
          </div>
        </dl>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={reset}>
            Submit another request
          </Button>
          <Link to="/services" className="inline-flex items-center px-2 text-sm font-medium text-ink underline-offset-4 hover:underline">
            Explore our services
          </Link>
        </div>
      </div>
    );
  }

  const busy = status === 'submitting';

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="relative border-t-[3px] border-accent bg-white p-6 shadow-deep sm:p-10" aria-describedby="form-note">
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-black/10 pb-6">
        <div>
          <h2 className="font-display text-2xl text-ink">Your details</h2>
          <p id="form-note" className="mt-1 text-[13px] text-steel">
            Fields marked <span aria-hidden="true">*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>
        </div>
      </div>

      {campaign && promo && (
        <p className="mb-8 flex items-center gap-2 bg-mist px-4 py-3 text-[13.5px] text-graphite">
          <span className="font-semibold text-ink">Offer:</span> {promo.name} — we’ll include seasonal rates in your quote where they apply.
        </p>
      )}

      {status === 'error' && serverError && (
        <div role="alert" className="mb-8 flex items-start gap-3 border border-red-700/25 bg-red-50 p-4 text-[14px] text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      )}

      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} />
        </label>
      </div>

      <fieldset disabled={busy} className="grid gap-6 sm:grid-cols-2">
        <legend className="sr-only">Booking request</legend>

        <Field id="full_name" label="Full Name" required error={errors.full_name}>
          <input id="full_name" name="full_name" className="field-input" autoComplete="name" value={values.full_name}
            onChange={(e) => set('full_name', e.target.value)} aria-invalid={!!errors.full_name}
            aria-describedby={errors.full_name ? 'full_name-error' : undefined} maxLength={120} required />
        </Field>

        <Field id="email" label="Work Email" required error={errors.email}>
          <input id="email" name="email" type="email" inputMode="email" className="field-input" autoComplete="email" value={values.email}
            onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined} maxLength={254} required />
        </Field>

        <Field id="phone" label="Phone" error={errors.phone}>
          <input id="phone" name="phone" type="tel" inputMode="tel" className="field-input" autoComplete="tel" value={values.phone}
            onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined} maxLength={40} />
        </Field>

        <Field id="company" label="Company" error={errors.company}>
          <input id="company" name="company" className="field-input" autoComplete="organization" value={values.company}
            onChange={(e) => set('company', e.target.value)} maxLength={160} />
        </Field>

        <Field id="service_interest" label="Service Interested In" error={errors.service_interest}>
          <select id="service_interest" name="service_interest" className="field-input" value={values.service_interest}
            onChange={(e) => set('service_interest', e.target.value)} aria-invalid={!!errors.service_interest}>
            <option value="">Select a service</option>
            {SERVICE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </Field>

        <Field id="team_size" label="Team Size" error={errors.team_size}>
          <select id="team_size" name="team_size" className="field-input" value={values.team_size}
            onChange={(e) => set('team_size', e.target.value)} aria-invalid={!!errors.team_size}>
            <option value="">Select team size</option>
            {TEAM_SIZE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </Field>

        <Field id="preferred_date" label="Preferred Date" error={errors.preferred_date}>
          <input id="preferred_date" name="preferred_date" type="date" className="field-input" min={todayISO()} value={values.preferred_date}
            onChange={(e) => set('preferred_date', e.target.value)} aria-invalid={!!errors.preferred_date}
            aria-describedby={errors.preferred_date ? 'preferred_date-error' : undefined} />
        </Field>

        <Field id="preferred_time" label="Preferred Time" error={errors.preferred_time}>
          <select id="preferred_time" name="preferred_time" className="field-input" value={values.preferred_time}
            onChange={(e) => set('preferred_time', e.target.value)}>
            <option value="">Select a time</option>
            {TIME_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </Field>

        <Field id="time_zone" label="Time Zone" error={errors.time_zone} className="sm:col-span-2">
          <select id="time_zone" name="time_zone" className="field-input" value={values.time_zone}
            onChange={(e) => set('time_zone', e.target.value)}>
            <option value="">Select your time zone</option>
            {TIME_ZONE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </Field>

        <Field id="message" label="What do you need help with?" error={errors.message} className="sm:col-span-2">
          <textarea id="message" name="message" rows={5} className="field-input resize-y" value={values.message}
            onChange={(e) => set('message', e.target.value)} maxLength={5000}
            placeholder="Your market, current lead sources, goals, volume…" aria-invalid={!!errors.message} />
        </Field>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3.5 text-[14px] leading-relaxed text-graphite">
            <input
              type="checkbox"
              name="consent"
              checked={values.consent}
              onChange={(e) => set('consent', e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-none border-black/30 accent-ink"
              aria-invalid={!!errors.consent}
              aria-describedby={errors.consent ? 'consent-error' : undefined}
              required
            />
            <span>
              <ConsentText text={copy.consent_text} /> <span className="text-ink" aria-hidden="true">*</span>
            </span>
          </label>
          {errors.consent && <p id="consent-error" className="field-error pl-8">{errors.consent}</p>}
        </div>
      </fieldset>

      <div className="mt-10 flex flex-col-reverse items-start gap-4 border-t border-black/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[13px] leading-relaxed text-steel">
          Submitting this form sends a request — your meeting is confirmed only once we email you.
        </p>
        <Button type="submit" size="lg" variant="accent" loading={busy} arrow className="w-full sm:w-auto">
          {busy ? 'Sending…' : copy.submit_label}
        </Button>
      </div>
    </form>
  );
}

/** Renders the consent sentence with "Privacy Policy" linked. */
function ConsentText({ text }: { text: string }) {
  const idx = text.indexOf('Privacy Policy');
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <Link to="/privacy-policy" target="_blank" className="font-medium text-ink underline underline-offset-2">
        Privacy Policy
      </Link>
      {text.slice(idx + 'Privacy Policy'.length)}
    </>
  );
}

function Field({
  id, label, required, error, children, className,
}: { id: string; label: string; required?: boolean; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="ml-0.5 text-ink" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
