import { AnimatePresence } from 'motion/react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { Sheet } from '@/components/sheet';
import { formatTaka } from '@/lib/format';
import { CartLine } from './cart-line';
import { ProgressBar, useFreeDelivery, useMinimumOrder } from './free-delivery';
import { useCart } from './use-cart';

function CartContent({ onClose }: { onClose: () => void }) {
  const { data: cart, error, refetch } = useCart();
  const freeDelivery = useFreeDelivery(cart?.itemsSubtotal ?? 0);
  const missingForMinimum = useMinimumOrder(cart?.itemsSubtotal ?? 0);

  if (!cart) {
    return error ? (
      <ErrorNotice error={error} onRetry={() => void refetch()} />
    ) : (
      <div role="status" aria-label="Loading your cart" className="flex flex-col gap-4">
        <div className="h-16 skeleton" />
        <div className="h-16 skeleton" />
      </div>
    );
  }
  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add something, and it appears here."
        action={
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Keep looking
          </button>
        }
      />
    );
  }
  return (
    <>
      <ul className="flex-1">
        <AnimatePresence initial={false}>
          {cart.items.map((item) => (
            <CartLine key={item.productId} item={item} />
          ))}
        </AnimatePresence>
      </ul>
      <div className="sticky bottom-0 -mx-5 flex flex-col gap-2 bg-base-100 px-5 pt-4">
        {freeDelivery && (
          <div>
            <p className="mb-1.5 font-semibold">{freeDelivery.text}</p>
            <ProgressBar progress={freeDelivery.progress} className="w-full" />
          </div>
        )}
        {missingForMinimum && <p className="font-semibold">{missingForMinimum}</p>}
        {cart.productSavings > 0 && (
          <p className="flex justify-between">
            <span>You save</span>
            <span className="tabular-nums">{formatTaka(cart.productSavings)}</span>
          </p>
        )}
        <p className="flex justify-between text-xl font-bold">
          <span>Products</span>
          <span className="tabular-nums">{formatTaka(cart.itemsSubtotal)}</span>
        </p>
        {/*
          Takes the place of the open panel in the history, which closes it. Back then leads to the
          page without the panel.
        */}
        <Link to="/cart" replace className="btn mt-1 btn-primary">
          View cart and delivery
        </Link>
      </div>
    </>
  );
}

/** The quick view of the cart, over every page of the shop. */
export function CartPanel({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Your cart" onClose={onClose}>
      <CartContent onClose={onClose} />
    </Sheet>
  );
}
