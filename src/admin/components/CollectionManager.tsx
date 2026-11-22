import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';
import { useSiteContent } from '../../hooks/useSiteContent';
import { errorMessage } from '../../lib/utils';
import { Badge, Btn, Card, ConfirmDialog, EmptyState, ErrorBox, IconBtn, LoadingRows, Modal, PageHeader } from './ui';

export interface BaseRow {
  id: string;
  sort_order: number;
  is_active?: boolean;
}

interface Props<T extends BaseRow, D> {
  table: string;
  select?: string;
  title: string;
  description: string;
  itemLabel: string;
  /** Primary + secondary text for each row in the list */
  renderRow: (row: T) => { title: ReactNode; subtitle?: ReactNode; meta?: ReactNode };
  /** New blank draft */
  blank: () => D;
  /** Row → editable draft */
  toDraft: (row: T) => D;
  /** Draft → DB payload (without id / sort_order) */
  toPayload: (draft: D) => Record<string, unknown>;
  validate?: (draft: D) => Record<string, string>;
  renderForm: (draft: D, set: (patch: Partial<D>) => void, errors: Record<string, string>) => ReactNode;
  /** Runs after the main row is saved (e.g. package features) */
  afterSave?: (id: string, draft: D) => Promise<void>;
  hasActive?: boolean;
  publicPath?: (row: T) => string;
  modalSize?: 'md' | 'lg';
}

/** Generic, reorderable CRUD list for website content tables. */
export function CollectionManager<T extends BaseRow, D>(props: Props<T, D>) {
  const { table, select = '*', title, description, itemLabel, renderRow, blank, toDraft, toPayload, validate, renderForm, afterSave, hasActive = true, publicPath, modalSize = 'md' } = props;
  const toast = useToast();
  const { reload: reloadSite } = useSiteContent();

  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<{ id: string | null; draft: D } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError('');
    const { data, error: err } = await supabase.from(table).select(select).order('sort_order').order('created_at');
    if (err) setError(errorMessage(err, `Could not load ${title.toLowerCase()}.`));
    else setRows((data ?? []) as unknown as T[]);
    setLoading(false);
  }, [table, select, title]);

  useEffect(() => {
    void load();
  }, [load]);

  const changed = async () => {
    await load();
    void reloadSite();
  };

  async function save() {
    if (!editing) return;
    const errs = validate?.(editing.draft) ?? {};
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const payload = toPayload(editing.draft);
      let id = editing.id;
      if (id) {
        const { error: err } = await supabase.from(table).update(payload).eq('id', id);
        if (err) throw err;
      } else {
        const nextOrder = rows.reduce((m, r) => Math.max(m, r.sort_order), 0) + 1;
        const { data, error: err } = await supabase.from(table).insert({ ...payload, sort_order: nextOrder }).select('id').single();
        if (err) throw err;
        id = (data as { id: string }).id;
      }
      if (afterSave && id) await afterSave(id, editing.draft);
      toast.success(`${itemLabel} saved. Changes are live on the website.`);
      setEditing(null);
      await changed();
    } catch (e) {
      const msg = errorMessage(e, 'Could not save.');
      toast.error(/duplicate key.*slug/i.test(msg) ? 'That URL slug is already in use. Please choose another.' : msg);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!toDelete) return;
    setDeleting(true);
    const { error: err } = await supabase.from(table).delete().eq('id', toDelete.id);
    setDeleting(false);
    if (err) return toast.error(errorMessage(err, 'Could not delete.'));
    toast.success(`${itemLabel} deleted.`);
    setToDelete(null);
    await changed();
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= rows.length) return;
    const reordered = [...rows];
    [reordered[index], reordered[j]] = [reordered[j], reordered[index]];
    const withOrder = reordered.map((r, i) => ({ ...r, sort_order: i + 1 }));
    setRows(withOrder);
    const updates = withOrder.filter((r, i) => r.sort_order !== rows[i]?.sort_order || r.id !== rows[i]?.id);
    const results = await Promise.all(updates.map((r) => supabase.from(table).update({ sort_order: r.sort_order }).eq('id', r.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      toast.error(errorMessage(failed.error, 'Could not reorder.'));
      await load();
    } else {
      void reloadSite();
    }
  }

  async function toggleActive(row: T) {
    setBusyId(row.id);
    const { error: err } = await supabase.from(table).update({ is_active: !row.is_active }).eq('id', row.id);
    setBusyId(null);
    if (err) return toast.error(errorMessage(err));
    toast.success(row.is_active ? `${itemLabel} hidden from the website.` : `${itemLabel} is now visible on the website.`);
    await changed();
  }

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          <Btn icon={<Plus className="h-4 w-4" />} onClick={() => { setErrors({}); setEditing({ id: null, draft: blank() }); }}>
            Add {itemLabel.toLowerCase()}
          </Btn>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={load} />
        </div>
      )}

      <Card bodyClassName="p-0">
        {loading ? (
          <LoadingRows />
        ) : rows.length === 0 ? (
          <EmptyState
            title={`No ${title.toLowerCase()} yet`}
            description={`Add your first ${itemLabel.toLowerCase()} to show it on the website.`}
            action={<Btn icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ id: null, draft: blank() })}>Add {itemLabel.toLowerCase()}</Btn>}
          />
        ) : (
          <ul className="divide-y divide-black/[0.06]">
            {rows.map((row, i) => {
              const r = renderRow(row);
              const hidden = hasActive && row.is_active === false;
              return (
                <li key={row.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                  <div className="flex flex-col">
                    <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="h-6 w-6">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </IconBtn>
                    <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="h-6 w-6">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </IconBtn>
                  </div>
                  <span className="w-6 text-center text-[12px] tabular-nums text-steel">{i + 1}</span>
                  <button className="min-w-0 flex-1 text-left" onClick={() => { setErrors({}); setEditing({ id: row.id, draft: toDraft(row) }); }}>
                    <span className={hidden ? 'block truncate text-sm font-medium text-steel' : 'block truncate text-sm font-medium text-ink'}>{r.title}</span>
                    {r.subtitle && <span className="mt-0.5 block truncate text-[12.5px] text-steel">{r.subtitle}</span>}
                  </button>
                  <div className="hidden items-center gap-2 sm:flex">
                    {r.meta}
                    {hidden && <Badge tone="outline">Hidden</Badge>}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {publicPath && !hidden && (
                      <a href={publicPath(row)} target="_blank" rel="noopener" className="hidden h-8 items-center rounded-md px-2 text-[12px] text-steel hover:bg-mist hover:text-ink md:inline-flex">
                        View
                      </a>
                    )}
                    {hasActive && (
                      <IconBtn label={hidden ? 'Show on website' : 'Hide from website'} onClick={() => toggleActive(row)} disabled={busyId === row.id}>
                        {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </IconBtn>
                    )}
                    <IconBtn label="Edit" onClick={() => { setErrors({}); setEditing({ id: row.id, draft: toDraft(row) }); }}>
                      <Pencil className="h-4 w-4" />
                    </IconBtn>
                    <IconBtn label="Delete" onClick={() => setToDelete(row)} className="hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </IconBtn>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Modal
        open={!!editing}
        onClose={() => !saving && setEditing(null)}
        title={editing?.id ? `Edit ${itemLabel.toLowerCase()}` : `New ${itemLabel.toLowerCase()}`}
        size={modalSize}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Btn>
            <Btn onClick={save} loading={saving}>
              Save
            </Btn>
          </>
        }
      >
        {editing && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            {renderForm(editing.draft, (patch) => setEditing((s) => (s ? { ...s, draft: { ...s.draft, ...patch } } : s)), errors)}
            <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${itemLabel.toLowerCase()}?`}
        message={
          <>
            This permanently removes it from the website. If you only want to hide it temporarily, use the <strong>eye</strong> icon instead.
          </>
        }
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
