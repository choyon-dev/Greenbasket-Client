import { Minus, Plus } from 'lucide-react';
import { useRef } from 'react';
import { getQuantity, type CartProduct } from './cart';
import { flyToCart } from './fly-to-cart';
import { useIsShopPreview } from './shop-preview';
import { useCart, useCartOwner, useCartActions } from './use-cart';

const STEP_BUTTON =
  'grid size-11 cursor-pointer place-items-center rounded-field transition-colors hover:bg-current/15 disabled:cursor-not-allowed';

interface QuantityControlProps {
  product: CartProduct;
  /** `aisle` stands directly on the colour of an aisle. */
  tone?: 'strong' | 'quiet' | 'aisle';
  /** Takes the whole width of its place. */
  isWide?: boolean;
}

const TONES = {
  strong: 'bg-primary text-primary-content',
  quiet: 'bg-base-200 text-base-content',
  aisle: 'bg-(--aisle-ink) text-(--aisle-ground)',
};

/** "Add" until the product is in the cart, then a quantity with minus and plus. */
export function QuantityControl({
  product,
  tone = 'strong',
  isWide = false,
}: QuantityControlProps) {
  const { kind } = useCartOwner();
  const isPreview = useIsShopPreview();
  const { data: cart } = useCart();
  const { changeBy } = useCartActions();
  const plusRef = useRef<HTMLButtonElement>(null);
  const { name, productId, availableStock } = product;
  const quantity = isPreview ? 0 : getQuantity(cart, productId);

  if (kind === 'staff' && !isPreview) return null;
  if (availableStock === 0 && quantity === 0) {
    return (
      <button
        type="button"
        disabled
        aria-label={`${name} is sold out`}
        className={`h-11 rounded-field bg-base-200 px-4 font-semibold text-base-content/75 ${isWide ? 'w-full' : ''}`}
      >
        Sold out
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      // The focus ring lies inside, where it stands out on every background.
      className={`h-11 items-center rounded-field font-semibold [&_:focus-visible]:-outline-offset-4 [&_:focus-visible]:outline-current ${isWide ? 'flex w-full justify-between' : 'inline-flex'} ${TONES[tone]}`}
    >
      {quantity > 0 && (
        <>
          <button
            type="button"
            aria-label={`One ${name} less`}
            className={STEP_BUTTON}
            onClick={() => {
              // This button disappears with the last piece, so the focus moves to its neighbour.
              if (quantity === 1) plusRef.current?.focus();
              changeBy(product, -1);
            }}
          >
            <Minus aria-hidden="true" className="size-5" />
          </button>
          <output className="min-w-6 text-center tabular-nums">{quantity}</output>
        </>
      )}
      <button
        ref={plusRef}
        type="button"
        disabled={kind === 'loading' && !isPreview}
        aria-label={quantity > 0 ? `One ${name} more` : `Add ${name} to cart`}
        className={
          quantity > 0
            ? STEP_BUTTON
            : 'flex h-full flex-1 cursor-pointer items-center justify-center gap-1 rounded-field pr-4 pl-3 transition-colors hover:bg-current/15'
        }
        onClick={(event) => {
          if (quantity < availableStock) flyToCart(event.currentTarget);
          changeBy(product, 1);
        }}
      >
        <Plus aria-hidden="true" className="size-5" />
        {quantity === 0 && <span>Add</span>}
      </button>
    </div>
  );
}
