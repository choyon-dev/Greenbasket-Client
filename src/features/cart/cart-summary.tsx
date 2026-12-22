import { Link } from 'react-router';
import { getLoginPath } from '@/features/session/return-path';
import { formatTaka } from '@/lib/format';
import type { Cart } from './cart';
import { ProgressBar, useFreeDelivery, useMinimumOrder } from './free-delivery';
import { useCartOwner } from './use-cart';

export const CHECKOUT_PATH = '/checkout';

/** A total that waits for the server shows as being worked out, never as a guess. */
function Amount({ value, free }: { value: number | null; free?: string }) {
  if (value === null) {
    return <span className="text-base-content/75">Working it out</span>;
  }
  return <span className="tabular-nums">{value === 0 && free ? free : formatTaka(value)}</span>;
}

/** Every amount here comes from the server, worked out as at checkout. */
export function CartSummary({ cart }: { cart: Cart }) {
  const { kind } = useCartOwner();
  const freeDelivery = useFreeDelivery(cart.itemsSubtotal);
  const missingForMinimum = useMinimumOrder(cart.itemsSubtotal);
  const hasIssue = cart.items.some(({ issue }) => issue !== null);
  // Guests sign in first and come back to checkout.
  const checkoutPath = kind === 'customer' ? CHECKOUT_PATH : getLoginPath(CHECKOUT_PATH);

  return (
    <section
      aria-labelledby="summary-heading"
      className="flex flex-col gap-3 rounded-box bg-base-200 p-5 lg:p-6"
    >
      <h2 id="summary-heading" className="text-2xl font-bold">
        Summary
      </h2>
      {freeDelivery && (
        <div>
          <p className="mb-1.5 font-semibold">{freeDelivery.text}</p>
          <ProgressBar progress={freeDelivery.progress} className="w-full" />
        </div>
      )}
      <dl aria-live="polite" className="flex flex-col gap-2">
        <div className="flex justify-between gap-4">
          <dt>Products</dt>
          <dd className="tabular-nums">{formatTaka(cart.itemsSubtotal)}</dd>
        </div>
        {cart.productSavings > 0 && (
          <div className="flex justify-between gap-4">
            <dt>Offers save you</dt>
            <dd className="tabular-nums">{formatTaka(cart.productSavings)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>Delivery</dt>
          <dd>
            <Amount value={cart.deliveryCharge} free="Free" />
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-base-300 pt-3 text-xl font-bold">
          <dt>Total</dt>
          <dd>
            <Amount value={cart.estimatedTotal} />
          </dd>
        </div>
      </dl>
      <p className="text-sm text-base-content/75">Add a coupon at checkout.</p>
      {missingForMinimum && (
        <p role="status" className="font-semibold">
          {missingForMinimum}
        </p>
      )}
      {cart.canCheckout && !missingForMinimum ? (
        <Link to={checkoutPath} className="btn btn-lg btn-primary">
          {kind === 'customer' ? 'Go to checkout' : 'Sign in to check out'}
        </Link>
      ) : (
        <>
          <button type="button" className="btn btn-lg btn-primary" disabled>
            Go to checkout
          </button>
          {hasIssue && (
            <p role="status" className="font-semibold text-error">
              Change or remove the products marked above first.
            </p>
          )}
        </>
      )}
    </section>
  );
}
