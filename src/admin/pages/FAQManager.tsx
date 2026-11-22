import { CollectionManager } from '../components/CollectionManager';
import { TextArea, TextInput, Toggle } from '../components/ui';
import type { Faq } from '../../types/content';

type Draft = { question: string; answer: string; is_active: boolean };

export default function FAQManager() {
  return (
    <CollectionManager<Faq, Draft>
      table="faqs"
      title="FAQs"
      description="Questions and answers shown on the FAQ page (pricing questions also appear on the Packages page)."
      itemLabel="Question"
      publicPath={() => '/faq'}
      renderRow={(f) => ({ title: f.question, subtitle: f.answer })}
      blank={() => ({ question: '', answer: '', is_active: true })}
      toDraft={(f) => ({ question: f.question, answer: f.answer, is_active: f.is_active })}
      validate={(d) => {
        const e: Record<string, string> = {};
        if (!d.question.trim()) e.question = 'Question is required.';
        if (!d.answer.trim()) e.answer = 'Answer is required.';
        return e;
      }}
      toPayload={(d) => ({ question: d.question.trim(), answer: d.answer.trim(), is_active: d.is_active })}
      renderForm={(d, set, errors) => (
        <>
          <TextInput label="Question" value={d.question} error={errors.question} onChange={(e) => set({ question: e.target.value })} />
          <TextArea label="Answer" rows={5} value={d.answer} error={errors.answer} onChange={(e) => set({ answer: e.target.value })} />
          <Toggle label="Show on website" checked={d.is_active} onChange={(is_active) => set({ is_active })} />
        </>
      )}
    />
  );
}
