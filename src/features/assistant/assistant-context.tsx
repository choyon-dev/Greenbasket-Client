import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Product } from '@/features/catalogue/catalogue-api';
import { useAskAssistant } from './assistant-api';

export interface ChatMessage {
  id: number;
  from: 'customer' | 'assistant';
  text: string;
  products: Product[];
  isError?: boolean;
}

interface AssistantState {
  isOpen: boolean;
  isThinking: boolean;
  messages: ChatMessage[];
  /** Opens the chat, and asks the question if there is one, such as from the home page. */
  open: (question?: string) => void;
  close: () => void;
  ask: (question: string) => void;
}

const AssistantContext = createContext<AssistantState | null>(null);

const MIN_QUESTION_LENGTH = 2;

/** The chat stays as it is while people move through the shop, until the page reloads. */
export function AssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const askAssistant = useAskAssistant();

  const addMessage = (message: Omit<ChatMessage, 'id'>) =>
    setMessages((all) => [...all, { ...message, id: (all.at(-1)?.id ?? 0) + 1 }]);

  const ask = (question: string) => {
    const trimmed = question.trim();
    if (trimmed.length < MIN_QUESTION_LENGTH || askAssistant.isPending) return;
    addMessage({ from: 'customer', text: trimmed, products: [] });
    askAssistant.mutate(trimmed, {
      onSuccess: ({ reply, products }) => addMessage({ from: 'assistant', text: reply, products }),
      onError: (error) =>
        addMessage({ from: 'assistant', text: error.message, products: [], isError: true }),
    });
  };

  const value: AssistantState = {
    isOpen,
    isThinking: askAssistant.isPending,
    messages,
    open: (question) => {
      setIsOpen(true);
      if (question) ask(question);
    },
    close: () => setIsOpen(false),
    ask,
  };
  return <AssistantContext value={value}>{children}</AssistantContext>;
}

export function useAssistant(): AssistantState {
  const state = useContext(AssistantContext);
  if (!state) throw new Error('useAssistant needs an AssistantProvider.');
  return state;
}
