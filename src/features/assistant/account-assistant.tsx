import { MessageCircleQuestion } from 'lucide-react';
import { Card } from '@/components/card';
import { useCanAsk } from './assistant-button';
import { ACCOUNT_QUESTIONS } from './assistant-chat';
import { useAssistant } from './assistant-context';

/** The way into the assistant from the account overview, with questions to start with. */
export function AccountAssistantCard() {
  const canAsk = useCanAsk();
  const { open } = useAssistant();
  if (!canAsk) return null;
  return (
    <Card
      title="Ask the assistant"
      description="It knows your orders and what you buy often. It suggests, and you decide: nothing changes until you press a button."
    >
      <ul aria-label="Questions about your account" className="flex flex-wrap gap-2">
        {ACCOUNT_QUESTIONS.map((question) => (
          <li key={question}>
            <button
              type="button"
              className="btn h-auto min-h-11 py-2 text-left font-medium"
              onClick={() => open(question)}
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Opens the assistant about one order, such as where it is or whether it can still be cancelled. */
export function AskAboutOrderButton({ orderNumber }: { orderNumber: string }) {
  const canAsk = useCanAsk();
  const { open } = useAssistant();
  if (!canAsk) return null;
  return (
    <button
      type="button"
      className="btn self-start"
      onClick={() => open(undefined, { orderNumber })}
    >
      <MessageCircleQuestion aria-hidden="true" className="size-5" />
      Ask about this order
    </button>
  );
}
