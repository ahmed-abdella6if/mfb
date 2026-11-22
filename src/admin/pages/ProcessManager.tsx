import { CollectionManager } from '../components/CollectionManager';
import { TextArea, TextInput, Toggle } from '../components/ui';
import type { ProcessStep } from '../../types/content';

type Draft = { title: string; description: string; is_active: boolean };

export default function ProcessManager() {
  return (
    <CollectionManager<ProcessStep, Draft>
      table="process_steps"
      title="How It Works"
      description="The steps shown on the How It Works page, the home page and service pages. Use the arrows to change their order."
      itemLabel="Step"
      publicPath={() => '/how-it-works'}
      renderRow={(s) => ({ title: s.title, subtitle: s.description })}
      blank={() => ({ title: '', description: '', is_active: true })}
      toDraft={(s) => ({ title: s.title, description: s.description, is_active: s.is_active })}
      validate={(d): Record<string, string> => (d.title.trim() ? {} : { title: 'Title is required.' })}
      toPayload={(d) => ({ title: d.title.trim(), description: d.description.trim(), is_active: d.is_active })}
      renderForm={(d, set, errors) => (
        <>
          <TextInput label="Step title" value={d.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
          <TextArea label="Description" rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} />
          <Toggle label="Show on website" checked={d.is_active} onChange={(is_active) => set({ is_active })} />
        </>
      )}
    />
  );
}
