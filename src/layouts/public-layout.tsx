import type { ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { MessageRegion } from '@/components/message-region';
import { CartPanel } from '@/features/cart/cart-panel';
import { useGuestCartSync } from '@/features/cart/use-cart';
import { useCartPanel } from '@/features/cart/use-cart-panel';
import { useMergeGuestCart } from '@/features/cart/use-merge-guest-cart';
import { ApiStatusBanner } from '@/features/health/api-status-banner';
import { BottomBar } from './shop/bottom-bar';
import { ShopFooter } from './shop/shop-footer';
import { ShopHeader } from './shop/shop-header';

/** `children` replaces the routed page when the router renders an error. */
export function PublicLayout({ children }: { children?: ReactNode }) {
  const cartPanel = useCartPanel();
  useGuestCartSync();
  useMergeGuestCart();

  return (
    <div
      data-theme="greenbasket-shop"
      className="flex min-h-dvh flex-col bg-base-100 font-shop text-base-content"
    >
      <a href="#main" className="btn btn-secondary absolute top-2 left-2 z-50 not-focus:sr-only">
        Skip to content
      </a>
      <ApiStatusBanner />
      <ShopHeader />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children ?? <Outlet />}
      </main>
      <ShopFooter />
      <BottomBar />
      <MessageRegion />
      {cartPanel.isOpen && <CartPanel onClose={cartPanel.close} />}
      <ScrollRestoration />
    </div>
  );
}
