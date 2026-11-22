import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Card, ErrorBox, LoadingRows, PageHeader } from '../components/ui';
import { SchemaFields, type FieldDef } from '../components/SchemaFields';
import { SaveBar } from '../components/SaveBar';
import { Tabs } from '../components/Tabs';
import { useSettingsDraft } from '../hooks/useSettingsDraft';

type TabId = 'hero' | 'home' | 'about' | 'pages' | 'contact' | 'booking' | 'images';

const SECTIONS: Record<TabId, { label: string; preview: string; cards: { title: string; description?: string; fields: FieldDef[] }[] }> = {
  hero: {
    label: 'Home hero',
    preview: '/',
    cards: [
      {
        title: 'Hero section',
        description: 'The first thing visitors see on the home page.',
        fields: [
          { path: 'hero.eyebrow', label: 'Eyebrow (small text above headline)', type: 'text', full: true },
          { path: 'hero.headline', label: 'Headline', type: 'textarea', rows: 2 },
          { path: 'hero.description', label: 'Description', type: 'textarea', rows: 3 },
          { path: 'hero.primary_cta_label', label: 'Primary button text', type: 'text' },
          { path: 'hero.primary_cta_href', label: 'Primary button link', type: 'link' },
          { path: 'hero.secondary_cta_label', label: 'Secondary button text', type: 'text', hint: 'Leave empty to hide the button.' },
          { path: 'hero.secondary_cta_href', label: 'Secondary button link', type: 'link' },
          { path: 'hero.trust_points', label: 'Trust points', type: 'list' },
        ],
      },
    ],
  },
  home: {
    label: 'Home sections',
    preview: '/',
    cards: [
      { title: 'Audiences', description: 'The “Built for” strip and About page list.', fields: [{ path: 'content.audiences', label: 'Who you serve', type: 'list' }] },
      {
        title: 'Services preview',
        fields: [
          { path: 'content.services_preview.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.services_preview.headline', label: 'Headline', type: 'text' },
          { path: 'content.services_preview.description', label: 'Description', type: 'textarea' },
        ],
      },
      {
        title: 'Packages preview',
        description: 'Also used at the top of the Packages page.',
        fields: [
          { path: 'content.packages_preview.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.packages_preview.headline', label: 'Headline', type: 'text' },
          { path: 'content.packages_preview.description', label: 'Description', type: 'textarea' },
          { path: 'content.packages_page.note', label: 'Pricing note (Packages page)', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Why M.F.B preview',
        fields: [
          { path: 'content.why_preview.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.why_preview.headline', label: 'Headline', type: 'text' },
          { path: 'content.why_preview.description', label: 'Description (optional)', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'How it works preview',
        fields: [
          { path: 'content.process_preview.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.process_preview.headline', label: 'Headline', type: 'text' },
          { path: 'content.process_preview.description', label: 'Description (optional)', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Final call to action',
        description: 'The dark band at the bottom of most pages.',
        fields: [
          { path: 'content.final_cta.headline', label: 'Headline', type: 'text', full: true },
          { path: 'content.final_cta.description', label: 'Description', type: 'textarea', rows: 2 },
          { path: 'content.final_cta.cta_label', label: 'Button text', type: 'text' },
          { path: 'content.final_cta.cta_href', label: 'Button link', type: 'link' },
        ],
      },
    ],
  },
  about: {
    label: 'About page',
    preview: '/about',
    cards: [
      {
        title: 'About Us',
        fields: [
          { path: 'content.about.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.about.headline', label: 'Headline', type: 'text' },
          { path: 'content.about.intro', label: 'Introduction', type: 'textarea', rows: 2 },
          { path: 'content.about.body', label: 'Body', type: 'textarea', rows: 4 },
          { path: 'content.about.highlights_title', label: 'Highlights heading', type: 'text', full: true },
          { path: 'content.about.highlights', label: 'Highlights', type: 'highlights' },
          { path: 'content.about.audiences_title', label: 'Audiences heading', type: 'text', full: true },
        ],
      },
    ],
  },
  pages: {
    label: 'Other pages',
    preview: '/services',
    cards: [
      {
        title: 'Services page',
        fields: [
          { path: 'content.services_page.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.services_page.headline', label: 'Headline', type: 'text' },
          { path: 'content.services_page.description', label: 'Description', type: 'textarea' },
        ],
      },
      {
        title: 'How It Works page',
        fields: [
          { path: 'content.how_it_works_page.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.how_it_works_page.headline', label: 'Headline', type: 'text' },
          { path: 'content.how_it_works_page.description', label: 'Description', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Why M.F.B page',
        fields: [
          { path: 'content.why_page.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.why_page.headline', label: 'Headline', type: 'text' },
        ],
      },
      {
        title: 'FAQ page',
        fields: [
          { path: 'content.faq_page.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.faq_page.headline', label: 'Headline', type: 'text' },
          { path: 'content.faq_page.description', label: 'Description', type: 'textarea', rows: 2 },
        ],
      },
    ],
  },
  contact: {
    label: 'Contact page',
    preview: '/contact',
    cards: [
      {
        title: 'Contact Us',
        description: 'Email, phone and address are set in Website Settings → Contact.',
        fields: [
          { path: 'content.contact.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.contact.headline', label: 'Headline', type: 'text' },
          { path: 'content.contact.intro', label: 'Introduction', type: 'textarea', rows: 2 },
          { path: 'content.contact.how_to_reach', label: 'How to reach us', type: 'textarea', rows: 3 },
        ],
      },
    ],
  },
  booking: {
    label: 'Booking page',
    preview: '/book-a-call',
    cards: [
      {
        title: 'Book a Call',
        fields: [
          { path: 'content.booking.eyebrow', label: 'Eyebrow', type: 'text' },
          { path: 'content.booking.headline', label: 'Headline', type: 'text' },
          { path: 'content.booking.description', label: 'Description', type: 'textarea' },
          { path: 'content.booking.trust_points', label: 'Trust points', type: 'list' },
          { path: 'content.booking.submit_label', label: 'Submit button text', type: 'text', full: true },
          { path: 'content.booking.consent_text', label: 'Consent checkbox text', type: 'textarea', rows: 2, hint: 'The words “Privacy Policy” are linked automatically.' },
        ],
      },
      {
        title: 'After submitting',
        description: 'Shown after a visitor sends the form. Do not promise that the meeting is confirmed.',
        fields: [
          { path: 'content.booking.success_title', label: 'Confirmation title', type: 'text', full: true },
          { path: 'content.booking.success_message', label: 'Confirmation message', type: 'textarea', rows: 3 },
        ],
      },
    ],
  },
  images: {
    label: 'Images',
    preview: '/',
    cards: [
      {
        title: 'Page images',
        description: 'Images are shown in black & white to match the brand. Upload JPG, PNG or WebP up to 5 MB.',
        fields: [
          { path: 'images.hero', label: 'Home hero image', type: 'image' },
          { path: 'images.about', label: 'About page image', type: 'image' },
          { path: 'images.services', label: 'Services page image', type: 'image' },
          { path: 'images.process', label: 'How It Works image', type: 'image' },
          { path: 'images.contact', label: 'Contact page background', type: 'image' },
          { path: 'images.cta', label: 'Call-to-action background', type: 'image' },
        ],
      },
    ],
  },
};

export default function ContentManager() {
  const { draft, set, save, saving, loading, error, reload, dirty, reset } = useSettingsDraft();
  const [tab, setTab] = useState<TabId>('hero');
  const section = SECTIONS[tab];

  return (
    <>
      <PageHeader
        title="Hero & Page Copy"
        description="Edit headlines, descriptions, buttons and images across the website."
        actions={
          <a href={section.preview} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-md border border-black/15 bg-white px-4 text-sm font-medium text-ink hover:bg-mist">
            Preview <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      />
      <Tabs tabs={(Object.keys(SECTIONS) as TabId[]).map((id) => ({ id, label: SECTIONS[id].label }))} value={tab} onChange={setTab} />

      {error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : loading || !draft ? (
        <Card>
          <LoadingRows />
        </Card>
      ) : (
        <div className="space-y-6">
          {section.cards.map((c) => (
            <Card key={c.title} title={c.title} description={c.description}>
              <SchemaFields fields={c.fields} data={draft} set={set} />
            </Card>
          ))}
        </div>
      )}
      <SaveBar dirty={dirty} saving={saving} onReset={reset} onSave={() => void save(['hero', 'content', 'images'])} />
    </>
  );
}
