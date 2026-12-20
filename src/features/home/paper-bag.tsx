import bagBack from '@/assets/paper-bag-back.webp';
import bagFront from '@/assets/paper-bag-front.webp';
import type { CartItem } from '@/features/cart/cart';
import { ProgressBar, useFreeDelivery } from '@/features/cart/free-delivery';
import { useCart, useCartOwner } from '@/features/cart/use-cart';
import { useCartPanel } from '@/features/cart/use-cart-panel';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { formatCount, formatTaka } from '@/lib/format';
import { BAG_PLACES } from './places';

/** The first products of the cart look out of the bag. Each keeps its place while others change. */
function Contents({ items }: { items: CartItem[] }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 isolate [clip-path:polygon(-30%_-70%,130%_-70%,130%_11%,90%_11%,88%_98%,12%_98%,10%_11%,-30%_11%)]"
    >
      {items.slice(0, BAG_PLACES.length).map((item, index) => {
        const place = BAG_PLACES[index];
        return (
          place && (
            <div
              key={item.productId}
              className="absolute h-[48%] w-[46%] animate-drop-into-bag"
              style={{
                left: `${place.left}%`,
                top: `${place.top}%`,
                rotate: `${place.turn}deg`,
                zIndex: index,
              }}
            >
              <ProductPicture
                imageUrl={item.imageUrl}
                cutoutUrl={item.cutoutUrl}
                className="size-full object-bottom"
                isUrgent
              />
            </div>
          )
        );
      })}
    </div>
  );
}

/** A longer total is printed smaller, so that it always fits on the bag. */
const getTotalSize = (total: string) => `min(3.75rem, ${150 / total.length}cqi)`;

/** The cart as a paper bag. It shows the number of items, the total and the way to free delivery. */
export function PaperBag() {
  const { kind } = useCartOwner();
  const { data: cart } = useCart();
  const { open } = useCartPanel();
  const itemCount = cart?.itemCount ?? 0;
  const subtotal = cart?.itemsSubtotal ?? 0;
  const total = formatTaka(subtotal);
  const freeDelivery = useFreeDelivery(subtotal);

  return (
    <div
      data-cart-target
      className="absolute bottom-0 left-[26%] aspect-[10/11] w-[48%] drop-shadow-[0_1.5rem_1.5rem_rgb(0_40_20/0.35)] lg:left-[29.5%] lg:w-[43%]"
    >
      <div key={itemCount} className="absolute inset-0 origin-bottom animate-bump">
        <img src={bagBack} alt="" className="absolute inset-0 size-full" />
      </div>
      <Contents items={cart?.items ?? []} />
      <img src={bagFront} alt="" className="absolute inset-0 size-full" />
      {kind !== 'staff' && (
        <button
          type="button"
          className="@container absolute inset-x-[12%] top-[16%] bottom-[5%] flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-field text-center text-sm leading-tight font-semibold text-kraft-ink focus-visible:outline-kraft-ink lg:text-base"
          onClick={open}
        >
          <span>{itemCount > 0 ? formatCount(itemCount, 'item') : 'Still empty'}</span>
          <strong
            className="leading-none font-extrabold tracking-tighter tabular-nums"
            style={{ fontSize: getTotalSize(total) }}
          >
            {total}
          </strong>
          {freeDelivery && (
            <>
              <ProgressBar progress={freeDelivery.progress} className="my-1.5 w-11/12" />
              <span>{freeDelivery.text}</span>
            </>
          )}
          <span className="mt-1 underline underline-offset-4">Open cart</span>
        </button>
      )}
    </div>
  );
}
