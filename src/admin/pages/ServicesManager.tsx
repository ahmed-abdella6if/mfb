import { CollectionManager } from '../components/CollectionManager';
import { ListEditor } from '../components/ListEditor';
import { IconPicker } from '../components/IconPicker';
import { ImageField } from '../components/ImageField';
import { TextArea, TextInput, Toggle } from '../components/ui';
import { Icon } from '../../components/common/Icon';
import type { Service } from '../../types/content';
import { slugify } from '../../lib/utils';

type Draft = Omit<Service, 'id' | 'sort_order'> & { slugTouched: boolean };

export default function ServicesManager() {
  return (
    <CollectionManager<Service, Draft>
      table="services"
      title="Services"
      description="Services appear on the home page, the Services page, the navigation menu and each service's own page."
      itemLabel="Service"
      modalSize="lg"
      publicPath={(s) => `/services/${s.slug}`}
      renderRow={(s) => ({
        title: (
          <span className="flex items-center gap-2">
            <Icon name={s.icon} className="h-4 w-4 shrink-0 text-graphite" /> {s.title}
          </span>
        ),
        subtitle: `/services/${s.slug} · ${s.summary}`,
      })}
      blank={() => ({
        slug: '', slugTouched: false, title: '', short_title: '', summary: '', description: '', icon: 'briefcase',
        features: [], benefits: [], image_url: null, cta_label: 'Schedule a 15-Min Call', is_active: true,
      })}
      toDraft={(s) => ({ ...s, slugTouched: true })}
      validate={(d) => {
        const e: Record<string, string> = {};
        if (!d.title.trim()) e.title = 'Title is required.';
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = 'Use lowercase letters, numbers and hyphens only.';
        if (!d.summary.trim()) e.summary = 'A short summary is required.';
        return e;
      }}
      toPayload={(d) => ({
        slug: d.slug,
        title: d.title.trim(),
        short_title: d.short_title?.trim() || null,
        summary: d.summary.trim(),
        description: d.description.trim(),
        icon: d.icon,
        features: d.features.map((f) => f.trim()).filter(Boolean),
        benefits: d.benefits.map((f) => f.trim()).filter(Boolean),
        image_url: d.image_url || null,
        cta_label: d.cta_label?.trim() || null,
        is_active: d.is_active,
      })}
      renderForm={(d, set, errors) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Title"
              value={d.title}
              error={errors.title}
              onChange={(e) => set({ title: e.target.value, ...(d.slugTouched ? {} : { slug: slugify(e.target.value) }) })}
            />
            <TextInput label="Short title (menus)" value={d.short_title ?? ''} onChange={(e) => set({ short_title: e.target.value })} hint="Optional. Used in the navigation and footer." />
            <TextInput
              label="URL slug"
              value={d.slug}
              error={errors.slug}
              hint={`Page address: /services/${d.slug || '…'}`}
              onChange={(e) => set({ slug: slugify(e.target.value), slugTouched: true })}
            />
            <TextInput label="Button label" value={d.cta_label ?? ''} onChange={(e) => set({ cta_label: e.target.value })} />
          </div>
          <TextArea label="Summary" rows={2} value={d.summary} error={errors.summary} onChange={(e) => set({ summary: e.target.value })} hint="Shown on service cards and as the page description." />
          <TextArea label="Description" rows={4} value={d.description} onChange={(e) => set({ description: e.target.value })} hint="Shown in the overview section of the service page." />
          <IconPicker value={d.icon} onChange={(icon) => set({ icon })} />
          <div className="grid gap-5 sm:grid-cols-2">
            <ListEditor label="Features" items={d.features} onChange={(features) => set({ features })} placeholder="Add a feature" />
            <ListEditor label="Benefits" items={d.benefits} onChange={(benefits) => set({ benefits })} placeholder="Add a benefit" />
          </div>
          <ImageField label="Page image (optional)" value={d.image_url} onChange={(image_url) => set({ image_url })} folder="services" />
          <Toggle label="Show on website" checked={d.is_active} onChange={(is_active) => set({ is_active })} />
        </>
      )}
    />
  );
}
