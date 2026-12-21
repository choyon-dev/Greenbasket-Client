import { ChevronRight, Star } from 'lucide-react';
import { formatDate, formatTaka } from '@/lib/format';
import type { Product } from './catalogue-api';

/** The price now, and the regular price during an offer. `className` sets the size of the first. */
export function Price({ product, className }: { product: Product; className: string }) {
  const { regularPrice, sellingPrice } = product;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span className={`font-title leading-none font-black ${className}`}>
        {formatTaka(sellingPrice)}
      </span>
      {sellingPrice < regularPrice && (
        <>
          <span className="sr-only">instead of</span>
          <s>{formatTaka(regularPrice)}</s>
        </>
      )}
    </p>
  );
}

export function DiscountLabel({ product }: { product: Product }) {
  if (product.discountPercent === 0) return null;
  return (
    <p className="w-fit rounded-selector bg-error px-2 py-0.5 text-sm font-bold text-error-content">
      {product.discountPercent}% off
    </p>
  );
}

export function StockNote({ product }: { product: Product }) {
  if (product.stockStatus === 'out_of_stock') {
    return <p className="text-sm font-semibold text-error">Sold out</p>;
  }
  if (product.stockStatus === 'low_stock') {
    return <p className="text-sm font-semibold text-error">Only {product.stock} left</p>;
  }
  return <p className="text-sm text-base-content/75">In stock</p>;
}

export function OfferEnd({ product }: { product: Product }) {
  return product.offerUntil ? (
    <p className="text-sm">Offer until {formatDate(product.offerUntil)}</p>
  ) : null;
}

export function Rating({ product }: { product: Product }) {
  if (product.ratingAverage === null) return null;
  return (
    <p className="flex items-center gap-1 text-sm">
      <Star aria-hidden="true" className="size-4 fill-secondary" strokeWidth={1.25} />
      <span className="sr-only">Rating</span>
      {product.ratingAverage}
      <span className="text-base-content/75">({product.ratingCount})</span>
    </p>
  );
}

/**
 * Shows that the card opens the product. The link that covers the card does the work and has the
 * name for screen readers, so this is only seen.
 */
export function DetailsHint() {
  return (
    <span
      aria-hidden="true"
      className="ml-auto inline-flex shrink-0 items-center text-sm font-semibold text-base-content underline-offset-4 group-hover:underline"
    >
      Details
      <ChevronRight className="size-4" />
    </span>
  );
}
