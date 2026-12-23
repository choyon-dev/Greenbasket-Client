import { Send } from 'lucide-react';
import { useId, useState } from 'react';
import { Card } from '@/components/card';
import type { AssistantLink, AssistantTurn } from '@/features/assistant/assistant-api';
import { useTryAssistant, type AssistantSettingsInput } from './assistant-settings-api';

interface Turn extends AssistantTurn {
  id: number;
  products?: string[];
  links?: AssistantLink[];
  isError?: boolean;
}

interface TryAssistantProps {
  isAvailable: boolean;
  /** Null while the form has a mistake. */
  getSettings: () => AssistantSettingsInput | null;
}

/** A short chat with the settings on the screen. Nothing is saved, and it is not counted. */
export function TryAssistant({ isAvailable, getSettings }: TryAssistantProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const ask = useTryAssistant();
  const inputId = useId();

  const add = (turn: Omit<Turn, 'id'>) =>
    setTurns((all) => [...all, { ...turn, id: (all.at(-1)?.id ?? 0) + 1 }]);

  const send = () => {
    const message = text.trim();
    if (message.length < 2 || ask.isPending) return;
    const settings = getSettings();
    if (!settings) {
      setProblem('Fix the marked fields first.');
      return;
    }
    setProblem(null);
    const history = turns
      .filter(({ isError }) => !isError)
      .map(({ from, text }) => ({ from, text }));
    add({ from: 'customer', text: message });
    setText('');
    ask.mutate(
      { message, history, settings },
      {
        onSuccess: ({ reply, products, links }) =>
          add({
            from: 'assistant',
            text: reply,
            products: products.map(({ name }) => name),
            links,
          }),
        onError: (error) => add({ from: 'assistant', text: error.message, isError: true }),
      },
    );
  };

  return (
    <Card
      title="Try it"
      description="Ask like a customer. It uses the settings on this page, even before you save."
      action={
        turns.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTurns([])}>
            Start again
          </button>
        )
      }
    >
      {!isAvailable ? (
        <p className="text-base-content/75">Connect OpenRouter to try the assistant.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {turns.length > 0 && (
            <ol aria-label="Test conversation" aria-live="polite" className="flex flex-col gap-3">
              {turns.map((turn) => (
                <li
                  key={turn.id}
                  className={`flex flex-col gap-1 ${turn.from === 'customer' ? 'items-end' : 'items-start'}`}
                >
                  <p className="sr-only">{turn.from === 'customer' ? 'You:' : 'Assistant:'}</p>
                  <p
                    className={`max-w-[90%] rounded-box px-3 py-2 whitespace-pre-line ${
                      turn.from === 'customer'
                        ? 'bg-base-content text-base-100'
                        : turn.isError
                          ? 'bg-tint-peach'
                          : 'bg-base-200'
                    }`}
                  >
                    {turn.text}
                  </p>
                  {turn.products && turn.products.length > 0 && (
                    <p className="text-sm text-base-content/75">
                      Product cards: {turn.products.join(', ')}
                    </p>
                  )}
                  {turn.links && turn.links.length > 0 && (
                    <p className="text-sm text-base-content/75">
                      Page buttons: {turn.links.map(({ title }) => title).join(', ')}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
          {ask.isPending && (
            <p role="status" className="flex items-center gap-2 text-base-content/75">
              <span className="loading loading-sm loading-dots" />
              Thinking…
            </p>
          )}
          {problem && (
            <p role="alert" className="text-error">
              {problem}
            </p>
          )}
          <form
            className="flex items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              Test question
            </label>
            <textarea
              id={inputId}
              rows={2}
              value={text}
              maxLength={500}
              placeholder="Do you deliver to Mirpur?"
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              className="textarea min-h-12 flex-1 resize-none"
            />
            <button
              type="submit"
              className="btn btn-square size-12 btn-primary"
              disabled={ask.isPending}
              aria-label="Ask"
            >
              <Send aria-hidden="true" className="size-5" />
            </button>
          </form>
        </div>
      )}
    </Card>
  );
}
