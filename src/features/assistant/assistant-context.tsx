import { createContext, useContext, useState, type ReactNode } from 'react';
import { useCartOwner } from '@/features/cart/use-cart';
import type { Product } from '@/features/catalogue/catalogue-api';
import { useAskAssistant, type AssistantAction, type AssistantLink } from './assistant-api';

export interface ChatMessage {
  id: number;
  from: 'customer' | 'assistant';
  text: string;
  products: Product[];
  actions: AssistantAction[];
  links?: AssistantLink[];
  isError?: boolean;
}

interface OpenOptions {
  /** The order the questions are about, when the chat opens from an order. */
  orderNumber?: string;
}

interface AssistantState {
  isOpen: boolean;
  isThinking: boolean;
  messages: ChatMessage[];
  /** Customers can ask about their own orders and habits. */
  isAboutAccount: boolean;
  orderNumber: string | null;
  /** Opens the chat, and asks the question if there is one, such as from the home page. */
  open: (question?: string, options?: OpenOptions) => void;
  close: () => void;
  ask: (question: string) => void;
  /** Questions then are about the whole account again. */
  forgetOrder: () => void;
}

const AssistantContext = createContext<AssistantState | null>(null);

const MIN_QUESTION_LENGTH = 2;

/** The chat stays as it is while people move through the shop, until the page reloads. */
export function AssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const askAssistant = useAskAssistant();
  const isCustomer = useCartOwner().kind === 'customer';

  const addMessage = (message: Omit<ChatMessage, 'id'>) =>
    setMessages((all) => [...all, { ...message, id: (all.at(-1)?.id ?? 0) + 1 }]);

  const ask = (question: string, about = orderNumber) => {
    const trimmed = question.trim();
    if (trimmed.length < MIN_QUESTION_LENGTH || askAssistant.isPending) return;
    // Failed answers say nothing about the question, so they stay out of the history.
    const history = messages
      .filter(({ isError }) => !isError)
      .map(({ from, text }) => ({ from, text }));
    addMessage({ from: 'customer', text: trimmed, products: [], actions: [] });
    askAssistant.mutate(
      { message: trimmed, history, isCustomer, orderNumber: about },
      {
        onSuccess: ({ reply, products, actions, links }) =>
          addMessage({ from: 'assistant', text: reply, products, actions, links }),
        onError: (error) =>
          addMessage({
            from: 'assistant',
            text: error.message,
            products: [],
            actions: [],
            isError: true,
          }),
      },
    );
  };

  const value: AssistantState = {
    isOpen,
    isThinking: askAssistant.isPending,
    messages,
    isAboutAccount: isCustomer,
    orderNumber: isCustomer ? orderNumber : null,
    open: (question, options) => {
      const about = options?.orderNumber ?? orderNumber;
      if (options?.orderNumber) setOrderNumber(options.orderNumber);
      setIsOpen(true);
      if (question) ask(question, about);
    },
    close: () => setIsOpen(false),
    ask,
    forgetOrder: () => setOrderNumber(null),
  };
  return <AssistantContext value={value}>{children}</AssistantContext>;
}

export function useAssistant(): AssistantState {
  const state = useContext(AssistantContext);
  if (!state) throw new Error('useAssistant needs an AssistantProvider.');
  return state;
}
