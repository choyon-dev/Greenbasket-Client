import { ProductThumbnail } from '@/components/product-thumbnail';
import { formatCount } from '@/lib/format';
import type { OrderPreviewItem } from './order-schemas';

interface OrderItemsPreviewProps {
  items: OrderPreviewItem[];
  /** Number of different products in the order. */
  productCount: number;
  /** Colour of the gap between overlapping pictures. Must match the surface below. */
  ringClass?: string;
}

/** Overlapping pictures of the first products, for example in a table row. */
export function OrderItemsPreview({
  items,
  productCount,
  ringClass = 'ring-base-100',
}: OrderItemsPreviewProps) {
  const hiddenCount = productCount - items.length;

  return (
    <div className="flex items-center gap-2">
      <div aria-hidden="true" className="flex -space-x-2">
        {items.map((item, index) => (
          <ProductThumbnail key={index} {...item} className={`size-9 ring-2 ${ringClass}`} />
        ))}
      </div>
      {hiddenCount > 0 && (
        <span aria-hidden="true" className="text-sm tabular-nums">
          +{hiddenCount}
        </span>
      )}
      <span className="sr-only">
        {formatCount(productCount, 'product')}: {items.map(({ name }) => name).join(', ')}
      </span>
    </div>
  );
}
