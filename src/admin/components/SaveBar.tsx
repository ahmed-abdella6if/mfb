import { Btn } from './ui';

/** Sticky save/discard bar shown while a form has unsaved changes. */
export function SaveBar({ dirty, saving, onSave, onReset }: { dirty: boolean; saving: boolean; onSave: () => void; onReset: () => void }) {
  return (
    <div
      className={
        'sticky bottom-4 z-20 mt-6 flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white/95 px-4 py-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)] backdrop-blur transition ' +
        (dirty ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0')
      }
      aria-hidden={!dirty}
    >
      <span className="text-[13px] text-graphite">You have unsaved changes.</span>
      <div className="flex gap-2">
        <Btn variant="ghost" size="sm" onClick={onReset} disabled={saving}>
          Discard
        </Btn>
        <Btn size="sm" onClick={onSave} loading={saving}>
          Save changes
        </Btn>
      </div>
    </div>
  );
}
