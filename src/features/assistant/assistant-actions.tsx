import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, PackageSearch } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { mergeIntoCart } from '@/features/cart/cart-api';
import { getCartKey, useCartOwner } from '@/features/cart/use-cart';
import { getProductPath } from '@/features/catalogue/catalogue-api';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { OrderStatusLabel } from '@/features/orders/status-label';
import { ReviewForm } from '@/features/product/review-form';
import { formatCount, formatTaka } from '@/lib/format';
import { announce } from '@/lib/messages';
import type { AssistantAction } from './assistant-api';

type Action<Type extends AssistantAction['type']> = Extract<AssistantAction, { type: Type }>;

const CARD = 'flex w-full flex-col gap-3 rounded-box bg-base-200 p-3';

/** Products to put in the cart, from a suggestion or an earlier order. Nothing changes before the tap. */
function CartAction({ action, onLeave }: { action: Action<'cart'>; onLeave: () => void }) {
  const queryClient = useQueryClient();
  const { customerId } = useCartOwner();
  const { items, fromOrderNumber, unavailable } = action;
  const fill = useMutation({
    mutationFn: () =>
      mergeIntoCart(items.map(({ product, quantity }) => ({ productId: product.id, quantity }))),
    onSuccess: async ({ cart, skippedProductIds }) => {
      const cartKey = getCartKey(customerId);
      await queryClient.cancelQueries({ queryKey: cartKey });
      queryClient.setQueryData(cartKey, cart);
      announce(`${formatCount(items.length - skippedProductIds.length, 'product')} in your cart.`);
    },
  });
  const skipped = new Set(fill.data?.skippedProductIds);
  const skippedNames = items.filter(({ product }) => skipped.has(product.id));
  const total = items.reduce(
    (sum, { product, quantity }) => sum + product.sellingPrice * quantity,
    0,
  );
  const title = fromOrderNumber ? `Order ${fromOrderNumber} again` : 'Suggested for your cart';

  return (
    <section aria-label={title} className={CARD}>
      <h3 className="font-semibold">{title}</h3>
      <ul className="flex flex-col gap-2">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="flex items-center gap-3 rounded-field bg-base-100 p-2">
            <ProductPicture
              imageUrl={product.images[0]?.url ?? null}
              cutoutUrl={product.cutoutUrl}
              className="size-11 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={getProductPath(product.slug)}
                onClick={onLeave}
                className="font-semibold hover:underline"
              >
                {product.name}
              </Link>
              <p className="text-sm tabular-nums">
                {quantity} × {product.unit}
              </p>
            </div>
            <p className="shrink-0 font-semibold tabular-nums">
              {formatTaka(product.sellingPrice * quantity)}
            </p>
          </li>
        ))}
      </ul>
      {unavailable.length > 0 && (
        <p className="text-sm">Not sold right now, so left out: {unavailable.join(', ')}.</p>
      )}
      <p className="flex justify-between font-semibold tabular-nums">
        <span>Estimated total</span>
        <span>{formatTaka(total)}</span>
      </p>
      {fill.isSuccess ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-semibold">
            <Check aria-hidden="true" className="size-5" />
            In your cart
          </p>
          <Link to="/cart" onClick={onLeave} className="btn btn-sm">
            View cart
          </Link>
          {skippedNames.length > 0 && (
            <p className="w-full text-sm">
              Sold out in the meantime: {skippedNames.map(({ product }) => product.name).join(', ')}
              .
            </p>
          )}
        </div>
      ) : (
        <>
          {fill.error && <ErrorNotice error={fill.error} />}
          <button
            type="button"
            className="btn btn-primary"
            disabled={fill.isPending}
            onClick={() => fill.mutate()}
          >
            {fill.isPending && <span className="loading loading-sm loading-spinner" />}
            Add {formatCount(items.length, 'product')} to cart
          </button>
          <p className="text-sm text-base-content/75">
            A product already in your cart keeps the larger amount.
          </p>
        </>
      )}
    </section>
  );
}

function OrderAction({ action, onLeave }: { action: Action<'order'>; onLeave: () => void }) {
  return (
    <Link
      to={`/account/orders/${action.orderId}`}
      onClick={onLeave}
      className={`${CARD} flex-row items-center hover:bg-base-300`}
    >
      <PackageSearch aria-hidden="true" className="size-6 shrink-0" />
      <span className="flex-1 font-semibold">Open order {action.orderNumber}</span>
      <OrderStatusLabel status={action.status} />
    </Link>
  );
}

/** A draft from the customer's own words. They change it as they like, and send it themselves. */
function ReviewAction({ action }: { action: Action<'review'> }) {
  const [isSent, setIsSent] = useState(false);
  const { product } = action;
  const title = `Review of ${product.name}`;
  return (
    <section aria-label={title} className={CARD}>
      <h3 className="font-semibold">{title}</h3>
      {isSent ? (
        <p role="status">Thank you. The shop reads every review before it appears.</p>
      ) : (
        <>
          <p className="text-sm">A draft. Change anything before you send it.</p>
          <ReviewForm
            productId={product.id}
            review={null}
            draft={{ rating: action.rating, text: action.text }}
            onDone={() => setIsSent(true)}
          />
        </>
      )}
    </section>
  );
}

interface AssistantActionsProps {
  actions: AssistantAction[];
  /** Leaving for another page closes the chat. */
  onLeave: () => void;
}

/** What the assistant offers to do. Each one waits for the customer's tap. */
export function AssistantActions({ actions, onLeave }: AssistantActionsProps) {
  return (
    <ul aria-label="Offers from the assistant" className="flex w-full flex-col gap-2">
      {actions.map((action) => (
        <li key={action.type === 'order' ? action.orderId : `${action.type}-${getKey(action)}`}>
          {action.type === 'cart' && <CartAction action={action} onLeave={onLeave} />}
          {action.type === 'order' && <OrderAction action={action} onLeave={onLeave} />}
          {action.type === 'review' && <ReviewAction action={action} />}
        </li>
      ))}
    </ul>
  );
}

function getKey(action: Action<'cart'> | Action<'review'>): string {
  return action.type === 'cart' ? (action.fromOrderNumber ?? 'suggested') : action.product.id;
}
