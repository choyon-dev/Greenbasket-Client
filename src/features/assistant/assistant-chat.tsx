import { ArrowRight, Send } from 'lucide-react';
import { m } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Sheet } from '@/components/sheet';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { getProductPath, type Product } from '@/features/catalogue/catalogue-api';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { useStore } from '@/features/store/use-store';
import { formatTaka } from '@/lib/format';
import { AssistantActions } from './assistant-actions';
import { MAX_QUESTION_LENGTH } from './assistant-api';
import { useAssistant, type ChatMessage } from './assistant-context';

function ProductRow({ product }: { product: Product }) {
  return (
    <li className="relative flex items-center gap-3 rounded-field bg-base-100 p-2">
      <ProductPicture
        imageUrl={product.images[0]?.url ?? null}
        cutoutUrl={product.cutoutUrl}
        className="size-14 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <Link
          to={getProductPath(product.slug)}
          className="font-semibold after:absolute after:inset-0 hover:underline"
        >
          {product.name}
        </Link>
        <p className="text-sm">
          {product.unit}, <span className="tabular-nums">{formatTaka(product.sellingPrice)}</span>
        </p>
      </div>
      {/* Above the link that covers the row. */}
      <div className="relative z-10 shrink-0">
        <QuantityControl product={toCartProduct(product)} tone="quiet" />
      </div>
    </li>
  );
}

function Message({ message, onLeave }: { message: ChatMessage; onLeave: () => void }) {
  const isCustomer = message.from === 'customer';
  return (
    <m.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col gap-2 ${isCustomer ? 'items-end' : 'items-start'}`}
    >
      <p className="sr-only">{isCustomer ? 'You:' : 'Assistant:'}</p>
      {/* Plain text: nothing that the model writes becomes HTML or a link. */}
      <p
        className={`max-w-[85%] rounded-box px-4 py-3 whitespace-pre-line ${
          isCustomer
            ? 'bg-base-content text-base-100'
            : message.isError
              ? 'bg-tint-peach'
              : 'bg-base-200'
        }`}
      >
        {message.text}
      </p>
      {message.products.length > 0 && (
        <ul
          aria-label="Products from the shop"
          className="flex w-full flex-col gap-2 rounded-box bg-base-200 p-2"
        >
          {message.products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </ul>
      )}
      {message.actions.length > 0 && (
        <AssistantActions actions={message.actions} onLeave={onLeave} />
      )}
      {message.links && message.links.length > 0 && (
        <ul aria-label="Pages of the shop" className="flex flex-wrap gap-2">
          {message.links.map(({ path, title }) => (
            <li key={path}>
              <Link to={path} onClick={onLeave} className="btn min-h-11 btn-outline btn-sm">
                {title}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </m.li>
  );
}

/** What a signed-in customer can ask about the account. */
export const ACCOUNT_QUESTIONS = [
  'Where is my latest order?',
  'Order my last delivery again',
  'Plan this week from what I usually buy',
  'Help me review what I bought',
];

interface AssistantChatProps {
  /** Questions that the store suggests, from the dashboard. */
  suggestions: string[];
}

/** The chat with the shopping assistant, in a sheet over the shop. */
export function AssistantChat({ suggestions }: AssistantChatProps) {
  const { messages, isThinking, close, ask, isAboutAccount, orderNumber, forgetOrder } =
    useAssistant();
  const questions = isAboutAccount
    ? orderNumber
      ? [`Where is order ${orderNumber}?`, `Can I still cancel order ${orderNumber}?`]
      : [...ACCOUNT_QUESTIONS, ...suggestions]
    : suggestions;
  const { data: store } = useStore();
  const name = store?.assistant.name ?? 'Shopping assistant';
  const greeting = store?.assistant.greeting;
  const [text, setText] = useState('');
  const inputId = useId();
  const endRef = useRef<HTMLDivElement>(null);

  const send = (question: string) => {
    ask(question);
    setText('');
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, isThinking]);

  return (
    <Sheet title={name} onClose={close}>
      <p className="rounded-field bg-base-200 px-3 py-2 text-sm">
        Answers come from an AI model. They are suggestions only and can be wrong, and prices and
        stock can change. The shop always shows what counts.
        {isAboutAccount &&
          ' It sees your orders, never your name, address or phone, and changes nothing until you press a button.'}
      </p>
      {orderNumber && (
        <p className="mt-2 flex items-center justify-between gap-2 rounded-field bg-tint-sky px-3 py-1 text-sm font-semibold">
          About order {orderNumber}
          <button type="button" className="btn btn-ghost btn-sm" onClick={forgetOrder}>
            Ask about everything
          </button>
        </p>
      )}
      <div className="flex-1 py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-3">
            {greeting && <p className="font-medium whitespace-pre-line">{greeting}</p>}
            <p>
              {isAboutAccount
                ? 'Ask about your orders, what to buy again, products, recipes, or delivery and payment.'
                : 'Ask about products, recipes, what to buy for the week, or delivery and payment.'}
            </p>
            {questions.length > 0 && (
              <ul aria-label="Questions to start with" className="flex flex-wrap gap-2">
                {questions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      className="btn h-auto min-h-11 py-2 text-left font-medium"
                      onClick={() => send(suggestion)}
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <ol aria-label="Conversation" aria-live="polite" className="flex flex-col gap-4">
            {messages.map((message) => (
              <Message key={message.id} message={message} onLeave={close} />
            ))}
          </ol>
        )}
        {isThinking && (
          <p role="status" className="mt-4 flex items-center gap-2 text-base-content/75">
            <span className="loading loading-sm loading-dots" />
            Thinking…
          </p>
        )}
        <div ref={endRef} />
      </div>
      <form
        className="sticky bottom-0 -mx-5 flex items-end gap-2 bg-base-100 px-5 pt-3"
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Your question
        </label>
        <textarea
          id={inputId}
          rows={1}
          value={text}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Ask a question"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              send(text);
            }
          }}
          className="textarea min-h-12 flex-1 resize-none text-base"
        />
        <button
          type="submit"
          className="btn btn-square size-12 btn-primary"
          disabled={isThinking}
          aria-label="Send"
        >
          <Send aria-hidden="true" className="size-5" />
        </button>
      </form>
    </Sheet>
  );
}
