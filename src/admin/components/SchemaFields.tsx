import { ListEditor } from './ListEditor';
import { ImageField } from './ImageField';
import { TextArea, TextInput } from './ui';
import { getPath } from '../hooks/useSettingsDraft';

export type FieldDef =
  | { path: string; label: string; type: 'text' | 'textarea' | 'link'; hint?: string; rows?: number; full?: boolean }
  | { path: string; label: string; type: 'list'; hint?: string; full?: boolean }
  | { path: string; label: string; type: 'image'; hint?: string; full?: boolean }
  | { path: string; label: string; type: 'highlights'; hint?: string; full?: boolean };

/** Renders a list of field definitions bound to paths inside a settings draft. */
export function SchemaFields({ fields, data, set }: { fields: FieldDef[]; data: unknown; set: (path: string, value: unknown) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const value = getPath(data, f.path);
        const span = f.full || f.type !== 'text' ? 'sm:col-span-2' : undefined;
        switch (f.type) {
          case 'text':
          case 'link':
            return (
              <TextInput
                key={f.path}
                label={f.label}
                hint={f.hint ?? (f.type === 'link' ? 'A page path like /book-a-call, or a full https:// link.' : undefined)}
                value={(value as string) ?? ''}
                onChange={(e) => set(f.path, e.target.value)}
                className={f.type === 'link' ? undefined : span}
              />
            );
          case 'textarea':
            return (
              <TextArea key={f.path} label={f.label} hint={f.hint} rows={f.rows ?? 3} value={(value as string) ?? ''} onChange={(e) => set(f.path, e.target.value)} className="sm:col-span-2" />
            );
          case 'list':
            return (
              <div key={f.path} className="sm:col-span-2">
                <ListEditor label={f.label} hint={f.hint} items={(value as string[]) ?? []} onChange={(v) => set(f.path, v)} />
              </div>
            );
          case 'image':
            return (
              <div key={f.path} className="sm:col-span-2">
                <ImageField label={f.label} hint={f.hint} value={value as string | null} onChange={(v) => set(f.path, v ?? '')} />
              </div>
            );
          case 'highlights': {
            const items = ((value as { title: string; description: string }[]) ?? []);
            const update = (next: typeof items) => set(f.path, next);
            return (
              <fieldset key={f.path} className="sm:col-span-2">
                <legend className="adm-label">{f.label}</legend>
                <div className="space-y-3">
                  {items.map((it, i) => (
                    <div key={i} className="rounded-lg border border-black/10 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[12px] font-medium text-steel">Item {i + 1}</span>
                        <div className="flex gap-2 text-[12px]">
                          <button type="button" disabled={i === 0} className="text-graphite hover:text-ink disabled:opacity-30" onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; update(n); }}>Up</button>
                          <button type="button" disabled={i === items.length - 1} className="text-graphite hover:text-ink disabled:opacity-30" onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; update(n); }}>Down</button>
                          <button type="button" className="text-red-700 hover:underline" onClick={() => update(items.filter((_, k) => k !== i))}>Remove</button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <input className="adm-input" aria-label={`Item ${i + 1} title`} placeholder="Title" value={it.title} onChange={(e) => { const n = [...items]; n[i] = { ...it, title: e.target.value }; update(n); }} />
                        <textarea className="adm-input" rows={2} aria-label={`Item ${i + 1} description`} placeholder="Description" value={it.description} onChange={(e) => { const n = [...items]; n[i] = { ...it, description: e.target.value }; update(n); }} />
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => update([...items, { title: '', description: '' }])} className="rounded-md border border-dashed border-black/20 px-3 py-2 text-[13px] font-medium text-graphite hover:border-ink hover:text-ink">
                    + Add item
                  </button>
                </div>
              </fieldset>
            );
          }
        }
      })}
    </div>
  );
}
