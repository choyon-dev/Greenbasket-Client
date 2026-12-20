import { Link } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { Sheet } from '@/components/sheet';
import { getProductPath } from '@/features/catalogue/catalogue-api';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { formatTaka } from '@/lib/format';
import type { CartItem } from './cart';
import { ProgressBar, useFreeDelivery } from './free-delivery';
import { QuantityControl } from './quantity-control';
import { useCart, useCartActions } from './use-cart';

function getIssueText({ issue, availableStock }: CartItem): string | null {
  if (issue === null) return null;
  if (issue === 'unavailable') return 'Not sold any more';
  return availableStock === 0 ? 'Sold out' : `Only ${availableStock} left`;
}

function CartLine({ item }: { item: CartItem }) {
  const { remove } = useCartActions();
  const issueText = getIssueText(item);

  return (
    <li className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-3 gap-y-2 border-b border-base-300 py-3">
      <ProductPicture imageUrl={item.imageUrl} cutoutUrl={item.cutoutUrl} className="size-14" />
      <div className="min-w-0">
        <Link to={getProductPath(item.slug)} className="font-semibold hover:underline">
          {item.name}
        </Link>
        <p className="text-sm text-base-content/75">
          {item.unit}, {formatTaka(item.unitPrice)}
        </p>
        {issueText && <p className="text-sm font-semibold text-error">{issueText}</p>}
      </div>
      <p className="self-start pt-0.5 text-right font-semibold tabular-nums">
        {formatTaka(item.lineTotal)}
      </p>
      <div className="col-span-2 col-start-2 flex items-center justify-between gap-3">
        {item.issue === 'unavailable' ? <span /> : <QuantityControl product={item} tone="quiet" />}
        <button
          type="button"
          aria-label={`Remove ${item.name}`}
          className="min-h-11 cursor-pointer px-1 text-sm underline underline-offset-4"
          onClick={() => remove(item)}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

function CartContent({ onClose }: { onClose: () => void }) {
  const { data: cart, error, refetch } = useCart();
  const freeDelivery = useFreeDelivery(cart?.itemsSubtotal ?? 0);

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
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Keep looking
          </button>
        }
      />
    );
  }
  return (
    <>
      <ul className="flex-1">
        {cart.items.map((item) => (
          <CartLine key={item.productId} item={item} />
        ))}
      </ul>
      <div className="sticky bottom-0 -mx-5 flex flex-col gap-2 bg-base-100 px-5 pt-4">
        {freeDelivery && (
          <div className="text-primary">
            <p className="mb-1.5 font-semibold">{freeDelivery.text}</p>
            <ProgressBar progress={freeDelivery.progress} className="w-full" />
          </div>
        )}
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
