import { ProductThumbnail } from '@/components/product-thumbnail';
import { formatNumber } from '@/lib/format';
import type { AdminSummary } from './overview-api';

export function TopProducts({ products }: { products: AdminSummary['topProducts'] }) {
  return (
    <section aria-labelledby="top-products-title" className="rounded-box bg-base-100 p-5 sm:p-6">
      <h2 id="top-products-title" className="mb-4 text-lg font-semibold">
        Best sellers
      </h2>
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
    </section>
  );
}
