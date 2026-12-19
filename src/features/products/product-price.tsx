import { formatTaka } from '@/lib/format';

interface ProductPriceProps {
  regularPrice: number;
  sellingPrice: number;
  discountPercent: number;
}

/** The current price, and the regular one when the product is on offer. */
export function ProductPrice({ regularPrice, sellingPrice, discountPercent }: ProductPriceProps) {
  return (
    <p className="tabular-nums">
      <span className="font-semibold">{formatTaka(sellingPrice)}</span>
      {sellingPrice < regularPrice && (
        <span className="text-sm">
          {' '}
          <span className="sr-only">Regular price </span>
          <s className="text-base-content/75">{formatTaka(regularPrice)}</s>
          {discountPercent > 0 && (
            <span className="font-medium text-error"> {discountPercent}% off</span>
          )}
        </span>
      )}
    </p>
  );
}
