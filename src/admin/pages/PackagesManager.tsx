import { supabase } from '../../lib/supabase';
import { CollectionManager } from '../components/CollectionManager';
import { ListEditor } from '../components/ListEditor';
import { Badge, TextArea, TextInput, Toggle } from '../components/ui';
import type { Package } from '../../types/content';
import { slugify } from '../../lib/utils';

type Draft = Omit<Package, 'id' | 'sort_order' | 'package_features'> & { features: string[]; slugTouched: boolean };

/** Atomically replace a package's features with the edited list (keeps order). */
async function saveFeatures(packageId: string, features: string[]) {
  const { error } = await supabase.rpc('replace_package_features', {
    p_package_id: packageId,
    p_labels: features.map((f) => f.trim()).filter(Boolean),
  });
  if (error) throw error;
}

export default function PackagesManager() {
  return (
    <CollectionManager<Package, Draft>
      table="packages"
      select="*, package_features(*)"
      title="Packages"
      description="Packages are shown on the home page and the Packages page. Prices stay hidden unless you turn them on."
      itemLabel="Package"
      modalSize="lg"
      publicPath={() => '/packages'}
      renderRow={(p) => ({
        title: p.name,
        subtitle: `${p.package_features?.length ?? 0} features · ${p.description}`,
        meta: (
          <>
            {p.badge && <Badge tone="dark">{p.badge}</Badge>}
            {p.is_featured && <Badge tone="outline">Highlighted</Badge>}
            {p.show_price && p.price_label && <Badge>{p.price_label}</Badge>}
          </>
        ),
      })}
      blank={() => ({
        slug: '', slugTouched: false, name: '', description: '', badge: '', perfect_for: '', cta_label: 'Schedule 15-Min Call', cta_href: '/book-a-call',
        price_label: '', show_price: false, is_featured: false, is_active: true, features: [],
      })}
      toDraft={(p) => ({
        ...p,
        slugTouched: true,
        features: [...(p.package_features ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((f) => f.label),
      })}
      validate={(d) => {
        const e: Record<string, string> = {};
        if (!d.name.trim()) e.name = 'Name is required.';
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = 'Use lowercase letters, numbers and hyphens only.';
        if (!d.cta_label.trim()) e.cta_label = 'Button text is required.';
        if (!d.cta_href.trim().startsWith('/') && !/^https?:\/\//.test(d.cta_href.trim())) e.cta_href = 'Use a page path like /book-a-call or a full https:// link.';
        if (d.show_price && !d.price_label?.trim()) e.price_label = 'Enter the price text or turn off "Show price".';
        return e;
      }}
      toPayload={(d) => ({
        slug: d.slug,
        name: d.name.trim(),
        description: d.description.trim(),
        badge: d.badge?.trim() || null,
        perfect_for: d.perfect_for?.trim() || null,
        cta_label: d.cta_label.trim(),
        cta_href: d.cta_href.trim(),
        price_label: d.price_label?.trim() || null,
        show_price: d.show_price,
        is_featured: d.is_featured,
        is_active: d.is_active,
      })}
      afterSave={(id, d) => saveFeatures(id, d.features)}
      renderForm={(d, set, errors) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Package name" value={d.name} error={errors.name}
              onChange={(e) => set({ name: e.target.value, ...(d.slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
            <TextInput label="Badge" value={d.badge ?? ''} onChange={(e) => set({ badge: e.target.value })} hint='Optional, e.g. "Popular".' />
            <TextInput label="Internal ID (slug)" value={d.slug} error={errors.slug} onChange={(e) => set({ slug: slugify(e.target.value), slugTouched: true })} />
            <TextInput label="Button text" value={d.cta_label} error={errors.cta_label} onChange={(e) => set({ cta_label: e.target.value })} />
            <TextInput label="Button link" value={d.cta_href} error={errors.cta_href} onChange={(e) => set({ cta_href: e.target.value })} hint="Usually /book-a-call" className="sm:col-span-2" />
          </div>
          <TextArea label="Description" rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} />
          <ListEditor label="Features" items={d.features} onChange={(features) => set({ features })} placeholder="Add a feature" />
          <TextArea label='"Perfect for" note' rows={2} value={d.perfect_for ?? ''} onChange={(e) => set({ perfect_for: e.target.value })} hint="Optional. Shown at the bottom of the card on the Packages page." />
          <div className="space-y-4 rounded-lg border border-black/10 p-4">
            <Toggle label="Highlight this package" description="Shown in the dark, featured style." checked={d.is_featured} onChange={(is_featured) => set({ is_featured })} />
            <Toggle label="Show price" description="Pricing is hidden by default — the card shows “Custom quote”." checked={d.show_price} onChange={(show_price) => set({ show_price })} />
            {d.show_price && (
              <TextInput label="Price text" value={d.price_label ?? ''} error={errors.price_label} onChange={(e) => set({ price_label: e.target.value })} placeholder="e.g. From $X / month" />
            )}
            <Toggle label="Show on website" checked={d.is_active} onChange={(is_active) => set({ is_active })} />
          </div>
        </>
      )}
    />
  );
}
