import { Star } from 'lucide-react';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { WishlistButton } from '@/features/wishlist/wishlist-button';
import type { Category, Product } from '@/features/catalogue/catalogue-api';
import { useStore } from '@/features/store/use-store';
import { formatCount, formatDate, formatTaka } from '@/lib/format';

/** On the colour of the aisle, so every text wears its ink, never the red of the shop. */
function StockLine({ product }: { product: Product }) {
  const { stockStatus, stock } = product;
  const text =
    stockStatus === 'out_of_stock'
      ? 'Sold out'
      : stockStatus === 'low_stock'
        ? `Only ${stock} left`
        : 'In stock';
  return <p className="font-semibold">{text}</p>;
}

function PriceLine({ product }: { product: Product }) {
  const { sellingPrice, regularPrice, offerUntil } = product;
  const saving = regularPrice - sellingPrice;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <p className="flex items-baseline gap-2 tabular-nums">
        <span className="font-title text-6xl leading-none font-black lg:text-7xl">
          {formatTaka(sellingPrice)}
        </span>
        {saving > 0 && (
          <>
            <span className="sr-only">instead of</span>
            <s className="text-xl">{formatTaka(regularPrice)}</s>
          </>
        )}
      </p>
      {saving > 0 && (
        <p className="rounded-selector bg-(--aisle-ink) px-2 py-0.5 font-bold text-(--aisle-ground)">
          Save {formatTaka(saving)}
        </p>
      )}
      {saving > 0 && offerUntil && <p className="w-full">Offer until {formatDate(offerUntil)}</p>}
    </div>
  );
}

interface ProductBuyBoxProps {
  product: Product;
  category: Category | undefined;
}

/** Everything needed to decide and to buy, next to the picture. */
export function ProductBuyBox({ product, category }: ProductBuyBoxProps) {
  const { data: store } = useStore();
  const { ratingAverage, ratingCount } = product;
  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <div>
        <h1 className="font-title text-[clamp(3rem,7vw,6rem)] leading-[0.9] font-black break-words">
          {product.name}
        </h1>
        <p className="mt-2 text-lg">{[product.unit, category?.name].filter(Boolean).join(', ')}</p>
        {product.shortDescription && (
          <p className="mt-3 max-w-prose text-lg text-pretty">{product.shortDescription}</p>
        )}
      </div>
      <a
        href="#reviews"
        className="flex w-fit min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
      >
        <Star aria-hidden="true" className="size-5 fill-current" strokeWidth={1.25} />
        {ratingAverage === null
          ? 'No reviews yet'
          : `${ratingAverage} of 5, ${formatCount(ratingCount, 'review')}`}
      </a>
      <PriceLine product={product} />
      <StockLine product={product} />
      <div className="max-w-sm">
        <QuantityControl product={toCartProduct(product)} tone="aisle" isWide />
      </div>
      <WishlistButton productId={product.id} productName={product.name} isLabelled />
      {store?.freeDeliveryThreshold ? (
        <p>Free delivery on orders from {formatTaka(store.freeDeliveryThreshold)}.</p>
      ) : null}
    </div>
  );
}
