import { ICONS, Icon } from '../../components/common/Icon';
import { cn } from '../../lib/utils';

export function IconPicker({ value, onChange, label = 'Icon' }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <fieldset>
      <legend className="adm-label">{label}</legend>
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-11">
        {Object.entries(ICONS).map(([key, { label: name }]) => (
          <button
            key={key}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={value === key}
            onClick={() => onChange(key)}
            className={cn(
              'flex aspect-square items-center justify-center rounded-md border transition',
              value === key ? 'border-ink bg-ink text-white' : 'border-black/10 text-graphite hover:border-black/30',
            )}
          >
            <Icon name={key} className="h-4 w-4" strokeWidth={1.7} />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
