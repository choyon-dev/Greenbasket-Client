import { MessageCircleQuestion } from 'lucide-react';
import { useAssistant } from '@/features/assistant/assistant-context';
import { useStore } from '@/features/store/use-store';
import { SectionHeading, WIDTH } from './section-heading';

/** Questions that the store suggests. Each one opens the chat and asks it. */
export function AssistantSection({ heading, items }: { heading: string; items: string[] }) {
  const { data: store } = useStore();
  const { open } = useAssistant();
  if (!store?.isAssistantEnabled) return null;
  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <ul className="mt-5 flex flex-wrap gap-3 lg:mt-8">
        {items.map((question) => (
          <li key={question}>
            <button
              type="button"
              className="btn h-auto min-h-12 rounded-full bg-base-200 py-2 text-left text-base font-semibold"
              onClick={() => open(question)}
            >
              <MessageCircleQuestion aria-hidden="true" className="size-5 shrink-0" />
              {question}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
