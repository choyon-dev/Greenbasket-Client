import { MessageCircleQuestion } from 'lucide-react';
import { useLocation } from 'react-router';
import { useCartOwner } from '@/features/cart/use-cart';
import { useHomePage } from '@/features/content/use-home-page';
import { useStore } from '@/features/store/use-store';
import { AssistantChat } from './assistant-chat';
import { useAssistant } from './assistant-context';

/** Pages about an order or an account, where a floating button would only cover the content. */
const NOT_SHOPPING = ['/account', '/checkout', '/payment'];

/** Whether this visitor may use the assistant: the store has it on, and staff have no use for it. */
export function useCanAsk(): boolean {
  const { data: store } = useStore();
  const { kind } = useCartOwner();
  return store?.isAssistantEnabled === true && kind !== 'staff';
}

/** The chat itself, wherever it was opened from: the bar of a phone, a button or the home page. */
export function AssistantMount() {
  const canAsk = useCanAsk();
  const { isOpen } = useAssistant();
  const { data: home } = useHomePage();
  if (!canAsk || !isOpen) return null;
  const section = home?.sections.find(({ key }) => key === 'assistant');
  return <AssistantChat suggestions={section?.key === 'assistant' ? section.items : []} />;
}

/**
 * The floating way into the chat on a computer. A phone or tablet has it in the bar at the bottom
 * instead, where it covers nothing.
 */
export function AssistantButton() {
  const canAsk = useCanAsk();
  const { open } = useAssistant();
  const { pathname } = useLocation();
  if (!canAsk || NOT_SHOPPING.some((start) => pathname.startsWith(start))) return null;
  return (
    <button
      type="button"
      onClick={() => open()}
      className="btn fixed right-6 bottom-6 z-20 hidden h-12 rounded-full px-5 shadow-lg btn-primary lg:inline-flex"
    >
      <MessageCircleQuestion aria-hidden="true" className="size-5" />
      Ask
      <span className="sr-only">the shopping assistant</span>
    </button>
  );
}
