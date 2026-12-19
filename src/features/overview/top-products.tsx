import { Card } from '@/components/card';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { formatNumber } from '@/lib/format';
import type { AdminSummary } from './overview-api';

export function TopProducts({ products }: { products: AdminSummary['topProducts'] }) {
  return (
    <Card title="Best sellers">
      {products.length === 0 ? (
        <p className="text-base-content/75">
          Products appear here after their first order is delivered.
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {products.map(({ productId, name, imageUrl, quantity }) => (
            <li key={productId} className="flex items-center gap-3">
              <ProductThumbnail name={name} imageUrl={imageUrl} className="size-11" />
              <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
              <span className="tabular-nums">{formatNumber(quantity)} sold</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
