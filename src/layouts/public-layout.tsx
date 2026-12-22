import { useMemo, useState, type ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { MessageRegion } from '@/components/message-region';
import { AssistantButton, AssistantMount } from '@/features/assistant/assistant-button';
import { AssistantProvider } from '@/features/assistant/assistant-context';
import { CartPanel } from '@/features/cart/cart-panel';
import { useGuestCartSync } from '@/features/cart/use-cart';
import { useCartPanel } from '@/features/cart/use-cart-panel';
import { useMergeGuestCart } from '@/features/cart/use-merge-guest-cart';
import { ApiStatusBanner } from '@/features/health/api-status-banner';
import { OrdersPausedBanner } from '@/features/store/orders-paused-banner';
import type { Ground, GroundContext } from './shop/ground';
import { BottomBar } from './shop/bottom-bar';
import { ShopFooter } from './shop/shop-footer';
import { ShopHeader } from './shop/shop-header';

/** `children` replaces the routed page when the router renders an error. */
export function PublicLayout({ children }: { children?: ReactNode }) {
  const cartPanel = useCartPanel();
  const [ground, setGround] = useState<Ground>();
  const context = useMemo<GroundContext>(() => ({ setGround }), []);
  useGuestCartSync();
  useMergeGuestCart();

  return (
    <AssistantProvider>
      <div
        data-theme="greenbasket-shop"
        data-aisle={ground?.colour}
        className="flex min-h-dvh flex-col bg-base-100 font-shop text-base-content"
      >
        <a href="#main" className="btn btn-primary absolute top-2 left-2 z-50 not-focus:sr-only">
          Skip to content
        </a>
        <ApiStatusBanner />
        <OrdersPausedBanner />
        <ShopHeader ground={ground} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          {children ?? <Outlet context={context} />}
        </main>
        <ShopFooter />
        <BottomBar />
        <MessageRegion />
        {cartPanel.isOpen && <CartPanel onClose={cartPanel.close} />}
        <AssistantButton />
        <AssistantMount />
        <ScrollRestoration />
      </div>
    </AssistantProvider>
  );
}
