import { CollectionManager } from '../components/CollectionManager';
import { IconPicker } from '../components/IconPicker';
import { TextArea, TextInput, Toggle } from '../components/ui';
import { Icon } from '../../components/common/Icon';
import type { WhyItem } from '../../types/content';

type Draft = { title: string; description: string; icon: string; is_active: boolean };

export default function WhyChooseUsManager() {
  return (
    <CollectionManager<WhyItem, Draft>
      table="why_choose_us"
      title="Why Choose Us"
      description="The reasons shown in the “A team that works like part of yours” sections and on the Why M.F.B page."
      itemLabel="Feature"
      publicPath={() => '/why-mfb'}
      renderRow={(w) => ({
        title: (
          <span className="flex items-center gap-2">
            <Icon name={w.icon} className="h-4 w-4 shrink-0 text-graphite" /> {w.title}
          </span>
        ),
        subtitle: w.description,
      })}
      blank={() => ({ title: '', description: '', icon: 'check', is_active: true })}
      toDraft={(w) => ({ title: w.title, description: w.description, icon: w.icon, is_active: w.is_active })}
      validate={(d): Record<string, string> => (d.title.trim() ? {} : { title: 'Title is required.' })}
      toPayload={(d) => ({ title: d.title.trim(), description: d.description.trim(), icon: d.icon, is_active: d.is_active })}
      renderForm={(d, set, errors) => (
        <>
          <TextInput label="Title" value={d.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
          <TextArea label="Description" rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} />
          <IconPicker value={d.icon} onChange={(icon) => set({ icon })} />
          <Toggle label="Show on website" checked={d.is_active} onChange={(is_active) => set({ is_active })} />
        </>
      )}
    />
  );
}
