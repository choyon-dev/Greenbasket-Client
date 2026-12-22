import { Link } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { ProductCard } from '@/features/catalogue/product-card';
import { useWishlist } from '@/features/wishlist/wishlist-api';

/** Room above every row, because the pictures stand out of the top of the cards. */
const GRID = 'grid grid-cols-2 gap-x-3 gap-y-14 pt-12 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4';

export function SavedPage() {
  const { data: products, error, refetch } = useWishlist();

  return (
    <>
      <PageHeader title="Saved" />
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !products ? (
        <div role="status" className="h-64 skeleton rounded-box">
          <span className="sr-only">Loading your saved products</span>
        </div>
      ) : products.length === 0 ? (
        <section className="rounded-box bg-base-100">
          <EmptyState
            title="Nothing saved yet"
            description="Tap the heart on a product to keep it here for your next order."
            action={
              <Link to="/shop" className="btn btn-primary">
                Go to the shop
              </Link>
            }
          />
        </section>
      ) : (
        <ul aria-label="Saved products" className={GRID}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              surface="white"
              headingLevel="h2"
              showsCategory
              isCompact
            />
          ))}
        </ul>
      )}
    </>
  );
}
