import { m } from 'motion/react';
import { Link } from 'react-router';
import { getProductPath } from '@/features/catalogue/catalogue-api';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { formatTaka } from '@/lib/format';
import type { CartItem } from './cart';
import { QuantityControl } from './quantity-control';
import { useCartActions } from './use-cart';

function getIssueText({ issue, availableStock }: CartItem): string | null {
  if (issue === null) return null;
  if (issue === 'unavailable') return 'Not sold any more';
  return availableStock === 0 ? 'Sold out' : `Only ${availableStock} left`;
}

/** One product in the cart: in the panel, and larger on the cart page. */
export function CartLine({ item, isLarge = false }: { item: CartItem; isLarge?: boolean }) {
  const { remove } = useCartActions();
  const issueText = getIssueText(item);

  return (
    // A row that arrives slides in; one that leaves slides out, and the others close the gap.
    <m.li
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      className={`grid items-center gap-x-3 gap-y-2 border-b border-base-300 ${isLarge ? 'grid-cols-[4.5rem_1fr_auto] py-4 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-5' : 'grid-cols-[3.5rem_1fr_auto] py-3'}`}
    >
      <ProductPicture
        imageUrl={item.imageUrl}
        cutoutUrl={item.cutoutUrl}
        className={isLarge ? 'size-18 sm:size-24 sm:row-span-2' : 'size-14'}
      />
      <div className="min-w-0">
        <Link
          to={getProductPath(item.slug)}
          className={`font-semibold hover:underline ${isLarge ? 'text-lg' : ''}`}
        >
          {item.name}
        </Link>
        <p className="text-sm text-base-content/75">
          {item.unit}, {formatTaka(item.unitPrice)}
        </p>
        {issueText && <p className="text-sm font-semibold text-error">{issueText}</p>}
      </div>
      <p
        className={`self-start pt-0.5 text-right font-semibold tabular-nums ${isLarge ? 'text-lg' : ''}`}
      >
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
    </m.li>
  );
}
