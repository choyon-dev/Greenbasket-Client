import { MessageCircleQuestion } from 'lucide-react';
import { useLocation } from 'react-router';
import { useCartOwner } from '@/features/cart/use-cart';
import { useHomePage } from '@/features/content/use-home-page';
import { useStore } from '@/features/store/use-store';
import { AssistantChat } from './assistant-chat';
import { useAssistant } from './assistant-context';

/** Pages about an order or an account, where the button would only cover the content. */
const NOT_SHOPPING = ['/account', '/checkout', '/payment'];

/** The way into the chat, on the shopping pages, while the store has the assistant on. */
export function AssistantButton() {
  const { data: store } = useStore();
  const { kind } = useCartOwner();
  const { isOpen, open } = useAssistant();
  const { data: home } = useHomePage();
  const { pathname } = useLocation();
  const isShopping = !NOT_SHOPPING.some((start) => pathname.startsWith(start));
  if (!store?.isAssistantEnabled || kind === 'staff' || !isShopping) return null;

  const section = home?.sections.find(({ key }) => key === 'assistant');
  const suggestions = section?.key === 'assistant' ? section.items : [];
  return (
    <>
      <button
        type="button"
        onClick={() => open()}
        className="btn fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 h-12 rounded-full px-5 shadow-lg btn-primary lg:right-6 lg:bottom-6"
      >
        <MessageCircleQuestion aria-hidden="true" className="size-5" />
        Ask
        <span className="sr-only">the shopping assistant</span>
      </button>
      {isOpen && <AssistantChat suggestions={suggestions} />}
    </>
  );
}
