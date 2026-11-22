import { useEffect, useState } from 'react';
import { CollectionManager } from '../components/CollectionManager';
import { ListEditor } from '../components/ListEditor';
import { Badge, Card, TextArea, TextInput, Toggle } from '../components/ui';
import { supabase } from '../../lib/supabase';
import { slugify } from '../../lib/utils';
import { formatOfferDate, isPromotionLive } from '../../hooks/usePromotion';
import { PROMO_PAGES, type PromoPage, type Promotion } from '../../types/content';

/* ------------------------------------------------------------------ Eastern-time date helpers */
const TZ = 'America/New_York';

/** Offset (ms) of America/New_York from UTC at a given instant. */
function etOffset(utcMs: number) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(new Date(utcMs))
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUtc - utcMs;
}

/** "2027-01-31" + "23:59" in Eastern Time → ISO timestamp (DST-aware). */
export function easternToISO(date: string, time: string) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = (time || '23:59').split(':').map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm, hh === 23 && mm === 59 ? 59 : 0);
  let utc = wall - etOffset(wall);
  utc = wall - etOffset(utc); // second pass settles DST transitions
  return new Date(utc).toISOString();
}

export function isoToEastern(iso: string | null): { date: string; time: string } {
  if (!iso) return { date: '', time: '' };
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

/* ------------------------------------------------------------------ Status */
function promoStatus(p: Promotion) {
  const now = Date.now();
  if (!p.is_active) return { label: 'Off', tone: 'outline' as const };
  if (p.starts_at && new Date(p.starts_at).getTime() > now) return { label: 'Scheduled', tone: 'warning' as const };
  if (new Date(p.ends_at).getTime() <= now) return { label: p.auto_hide_after_expiry ? 'Expired · hidden' : 'Expired · still shown', tone: 'danger' as const };
  return isPromotionLive(p, now) ? { label: 'Live', tone: 'success' as const } : { label: 'Off', tone: 'outline' as const };
}

/* ------------------------------------------------------------------ Draft */
type Draft = Omit<Promotion, 'id' | 'sort_order' | 'starts_at' | 'ends_at' | 'updated_at'> & {
  slugTouched: boolean;
  endDate: string;
  endTime: string;
  startDate: string;
  startTime: string;
};

function CheckboxList({ label, hint, options, value, onChange }: {
  label: string; hint?: string; options: { value: string; label: string }[]; value: string[]; onChange: (v: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="adm-label">{label}</legend>
      {hint && <p className="-mt-1 mb-2 text-[12.5px] text-steel">{hint}</p>}
      {options.length === 0 ? (
        <p className="text-[13px] text-steel">Nothing to choose from yet.</p>
      ) : (
        <div className="grid gap-1.5 sm:grid-cols-2">
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-md border border-black/10 px-3 py-2 text-[13.5px] transition hover:border-black/25">
              <input
                type="checkbox"
                className="h-4 w-4 accent-ink"
                checked={value.includes(o.value)}
                onChange={(e) => onChange(e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value))}
              />
              {o.label}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

/** Loads packages & services (including hidden ones) for the badge/page pickers. */
function useCatalog() {
  const [packages, setPackages] = useState<{ value: string; label: string }[]>([]);
  const [services, setServices] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    void supabase.from('packages').select('slug, name').order('sort_order').then(({ data }) => setPackages((data ?? []).map((p) => ({ value: p.slug, label: p.name }))));
    void supabase.from('services').select('slug, title, short_title').order('sort_order').then(({ data }) => setServices((data ?? []).map((s) => ({ value: s.slug, label: s.short_title || s.title }))));
  }, []);
  return { packages, services };
}

export default function PromotionsManager() {
  const catalog = useCatalog();

  return (
    <CollectionManager<Promotion, Draft>
      table="promotions"
      title="Promotional Campaigns"
      description="Seasonal offers shown across the website. Campaigns are messaging only: no prices or discounts are changed, and special rates are confirmed in each client's quote. If several campaigns are live, the first one in this list is shown."
      itemLabel="Campaign"
      modalSize="lg"
      publicPath={() => '/'}
      renderRow={(p) => {
        const s = promoStatus(p);
        return {
          title: p.name,
          subtitle: `${p.headline} · ends ${formatOfferDate(p.ends_at)} ET`,
          meta: <Badge tone={s.tone}>{s.label}</Badge>,
        };
      }}
      blank={() => {
        const end = new Date();
        end.setMonth(end.getMonth() + 1);
        return {
          slug: '', slugTouched: false, name: '', eyebrow: '', headline: '', description: '', occasions: [],
          expiration_message: '', terms_note: 'Special rates apply to selected services and packages only. Your rate is confirmed in your custom quote.',
          cta_label: 'Claim Your Seasonal Offer', cta_href: '/book-a-call',
          endDate: end.toISOString().slice(0, 10), endTime: '23:59', startDate: '', startTime: '',
          show_countdown: true, auto_hide_after_expiry: true, show_announcement_bar: true, announcement_text: '',
          display_pages: ['home', 'packages'], badge_label: 'Seasonal Offer', badge_package_slugs: [], service_slugs: [], is_active: false,
        };
      }}
      toDraft={(p) => {
        const end = isoToEastern(p.ends_at);
        const start = isoToEastern(p.starts_at);
        return { ...p, slugTouched: true, endDate: end.date, endTime: end.time, startDate: start.date, startTime: start.time };
      }}
      validate={(d) => {
        const e: Record<string, string> = {};
        if (!d.name.trim()) e.name = 'Campaign name is required.';
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = 'Use lowercase letters, numbers and hyphens only.';
        if (!d.headline.trim()) e.headline = 'Headline is required.';
        if (!d.cta_label.trim()) e.cta_label = 'Button text is required.';
        if (!d.cta_href.trim().startsWith('/') && !/^https?:\/\//.test(d.cta_href.trim())) e.cta_href = 'Use a page path like /book-a-call or a full https:// link.';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d.endDate)) e.endDate = 'Choose the date the offer ends.';
        if (d.startDate && d.endDate && easternToISO(d.startDate, d.startTime || '00:00') >= easternToISO(d.endDate, d.endTime)) e.startDate = 'The start must be before the end.';
        return e;
      }}
      toPayload={(d) => ({
        slug: d.slug,
        name: d.name.trim(),
        eyebrow: d.eyebrow?.trim() || null,
        headline: d.headline.trim(),
        description: d.description.trim(),
        occasions: d.occasions.map((o) => o.trim()).filter(Boolean),
        expiration_message: d.expiration_message?.trim() || null,
        terms_note: d.terms_note?.trim() || null,
        cta_label: d.cta_label.trim(),
        cta_href: d.cta_href.trim(),
        starts_at: d.startDate ? easternToISO(d.startDate, d.startTime || '00:00') : null,
        ends_at: easternToISO(d.endDate, d.endTime || '23:59'),
        show_countdown: d.show_countdown,
        auto_hide_after_expiry: d.auto_hide_after_expiry,
        show_announcement_bar: d.show_announcement_bar,
        announcement_text: d.announcement_text?.trim() || null,
        display_pages: d.display_pages,
        badge_label: d.badge_label?.trim() || null,
        badge_package_slugs: d.badge_package_slugs,
        service_slugs: d.service_slugs,
        is_active: d.is_active,
      })}
      renderForm={(d, set, errors) => {
        const endLabel = d.endDate ? formatOfferDate(easternToISO(d.endDate, d.endTime || '23:59')) : '';
        const ctaWithOffer = d.slug ? `/book-a-call?offer=${d.slug}` : '';
        return (
          <>
            <Card title="Status" bodyClassName="space-y-4">
              <Toggle label="Campaign is on" description="When off, nothing from this campaign appears on the website." checked={d.is_active} onChange={(is_active) => set({ is_active })} />
              <Toggle
                label="Hide automatically after it expires"
                description="Recommended. The website stops showing the campaign the moment the end date passes."
                checked={d.auto_hide_after_expiry}
                onChange={(auto_hide_after_expiry) => set({ auto_hide_after_expiry })}
              />
            </Card>

            <Card title="Content">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Campaign name" value={d.name} error={errors.name}
                  onChange={(e) => set({ name: e.target.value, ...(d.slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
                <TextInput label="Campaign ID" value={d.slug} error={errors.slug} hint="Used to tag leads that come from this campaign."
                  onChange={(e) => set({ slug: slugify(e.target.value), slugTouched: true })} />
                <TextInput label="Eyebrow (small label)" value={d.eyebrow ?? ''} onChange={(e) => set({ eyebrow: e.target.value })} hint="Defaults to the campaign name." className="sm:col-span-2" />
                <TextInput label="Headline" value={d.headline} error={errors.headline} onChange={(e) => set({ headline: e.target.value })} className="sm:col-span-2" />
              </div>
              <div className="mt-4 space-y-4">
                <TextArea label="Description" rows={6} value={d.description} onChange={(e) => set({ description: e.target.value })} hint="Separate paragraphs with a blank line. Do not promise specific discounts unless they are confirmed." />
                <ListEditor label="Occasions" items={d.occasions} onChange={(occasions) => set({ occasions })} placeholder="e.g. Thanksgiving" hint="Shown as small tags on the home page section." />
                <TextInput label="Expiration message" value={d.expiration_message ?? ''} onChange={(e) => set({ expiration_message: e.target.value })}
                  hint={endLabel ? `Update this if you change the end date (currently ${endLabel}).` : undefined} />
                <TextArea label="Fine print" rows={2} value={d.terms_note ?? ''} onChange={(e) => set({ terms_note: e.target.value })} hint="Make clear that special rates apply to selected services or packages." />
              </div>
            </Card>

            <Card title="Timing" description="All times are U.S. Eastern Time (ET).">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Ends on" type="date" value={d.endDate} error={errors.endDate} onChange={(e) => set({ endDate: e.target.value })} />
                <TextInput label="Ends at (ET)" type="time" value={d.endTime} onChange={(e) => set({ endTime: e.target.value })} hint="23:59 = end of that day." />
                <TextInput label="Starts on (optional)" type="date" value={d.startDate} error={errors.startDate} onChange={(e) => set({ startDate: e.target.value })} hint="Leave empty to start as soon as it's on." />
                <TextInput label="Starts at (ET)" type="time" value={d.startTime} onChange={(e) => set({ startTime: e.target.value })} disabled={!d.startDate} />
              </div>
              <div className="mt-4">
                <Toggle label="Show countdown timer" description="Counts down to the end date and disappears when the offer ends." checked={d.show_countdown} onChange={(show_countdown) => set({ show_countdown })} />
              </div>
            </Card>

            <Card title="Call to action">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Button text" value={d.cta_label} error={errors.cta_label} onChange={(e) => set({ cta_label: e.target.value })} />
                <TextInput label="Button link" value={d.cta_href} error={errors.cta_href} onChange={(e) => set({ cta_href: e.target.value })}
                  hint={ctaWithOffer ? `Tip: ${ctaWithOffer} tags bookings with this campaign.` : 'Usually the Book a Call page.'} />
              </div>
              {ctaWithOffer && d.cta_href !== ctaWithOffer && (
                <button type="button" onClick={() => set({ cta_href: ctaWithOffer })} className="mt-2 text-[12.5px] font-medium text-ink underline underline-offset-2">
                  Use {ctaWithOffer}
                </button>
              )}
            </Card>

            <Card title="Where it appears" bodyClassName="space-y-5">
              <Toggle label="Announcement bar" description="A slim bar above the header on every page." checked={d.show_announcement_bar} onChange={(show_announcement_bar) => set({ show_announcement_bar })} />
              {d.show_announcement_bar && (
                <TextInput label="Announcement text" value={d.announcement_text ?? ''} onChange={(e) => set({ announcement_text: e.target.value })} hint="Keep it short. The end date is added automatically." />
              )}
              <CheckboxList
                label="Page sections"
                options={PROMO_PAGES.map((p) => ({ value: p.value, label: p.label }))}
                value={d.display_pages}
                onChange={(v) => set({ display_pages: v as PromoPage[] })}
              />
            </Card>

            <Card title="Badges" bodyClassName="space-y-5">
              <TextInput label="Badge text" value={d.badge_label ?? ''} onChange={(e) => set({ badge_label: e.target.value })} hint='Shown on selected package cards, e.g. "Seasonal Offer".' />
              <CheckboxList
                label="Packages with a badge"
                hint="Requires the “Packages page” section above. Only selected packages are marked — prices are never changed."
                options={catalog.packages}
                value={d.badge_package_slugs}
                onChange={(badge_package_slugs) => set({ badge_package_slugs })}
              />
              <CheckboxList
                label="Services included in the offer"
                hint="These service pages show a short offer note (requires “Selected service pages”)."
                options={catalog.services}
                value={d.service_slugs}
                onChange={(service_slugs) => set({ service_slugs })}
              />
            </Card>
          </>
        );
      }}
    />
  );
}
