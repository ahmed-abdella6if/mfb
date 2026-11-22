import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { IconBtn } from './ui';

/** Edit an ordered list of short strings (features, benefits, trust points…). */
export function ListEditor({
  label, items, onChange, placeholder = 'Add an item', hint, max = 30,
}: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string; hint?: string; max?: number }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const v = draft.trim();
    if (!v || items.length >= max) return;
    onChange([...items, v]);
    setDraft('');
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <span className="adm-label">{label}</span>
      {hint && <p className="-mt-1 mb-2 text-[12.5px] text-steel">{hint}</p>}
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <input
              className="adm-input"
              value={it}
              aria-label={`${label} item ${i + 1}`}
              onChange={(e) => {
                const next = [...items];
                next[i] = e.target.value;
                onChange(next);
              }}
            />
            <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
              <ArrowUp className="h-3.5 w-3.5" />
            </IconBtn>
            <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
              <ArrowDown className="h-3.5 w-3.5" />
            </IconBtn>
            <IconBtn label="Remove" onClick={() => onChange(items.filter((_, k) => k !== i))} className="hover:text-red-700">
              <Trash2 className="h-3.5 w-3.5" />
            </IconBtn>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-1.5">
        <input
          className="adm-input"
          value={draft}
          placeholder={placeholder}
          aria-label={`New ${label.toLowerCase()} item`}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          className="inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-black/15 px-3 text-[13px] font-medium text-ink transition hover:bg-mist disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
    </div>
  );
}
