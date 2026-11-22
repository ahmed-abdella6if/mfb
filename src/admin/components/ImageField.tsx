import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { uploadAsset } from '../services/adminApi';
import { useToast } from '../../components/common/Toast';
import { errorMessage } from '../../lib/utils';
import { Btn } from './ui';

/** Upload an image to Supabase Storage (site-assets) or paste a URL. */
export function ImageField({
  label, value, onChange, folder = 'images', hint, preview = 'wide',
}: { label: string; value: string | null | undefined; onChange: (url: string | null) => void; folder?: string; hint?: string; preview?: 'wide' | 'logo' }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadAsset(file, folder);
      onChange(url);
      toast.success('Image uploaded. Remember to save.');
    } catch (e) {
      toast.error(errorMessage(e, 'Upload failed.'));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div>
      <span className="adm-label">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div
          className={
            preview === 'logo'
              ? 'flex h-20 w-44 shrink-0 items-center justify-center overflow-hidden rounded-md border border-black/10 bg-mist p-3'
              : 'flex aspect-[16/10] w-full shrink-0 items-center justify-center overflow-hidden rounded-md border border-black/10 bg-mist sm:w-44'
          }
        >
          {value ? (
            <img src={value} alt="" className={preview === 'logo' ? 'max-h-full max-w-full object-contain' : 'h-full w-full object-cover grayscale'} />
          ) : (
            <ImagePlus className="h-5 w-5 text-steel" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input className="adm-input" placeholder="https://…" value={value ?? ''} onChange={(e) => onChange(e.target.value.trim() || null)} aria-label={`${label} URL`} />
          <div className="flex gap-2">
            <Btn size="sm" variant="secondary" loading={busy} icon={<ImagePlus className="h-3.5 w-3.5" />} onClick={() => input.current?.click()}>
              Upload
            </Btn>
            {value && (
              <Btn size="sm" variant="ghost" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => onChange(null)}>
                Remove
              </Btn>
            )}
          </div>
          {hint && <p className="text-[12.5px] text-steel">{hint}</p>}
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </div>
      </div>
    </div>
  );
}
