import { ErrorNotice } from '@/components/error-notice';
import { RatingStars } from '@/components/rating-stars';
import type { Product } from '@/features/catalogue/catalogue-api';
import { formatCount, formatDate } from '@/lib/format';
import { OwnReviewBox } from './own-review';
import { useProductReviews } from './product-reviews-api';

/** Approved reviews only, with first names. Anyone reads them; only buyers write. */
export function ProductReviews({ product }: { product: Product }) {
  const { data, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useProductReviews(product.slug);
  const reviews = data?.pages.flatMap(({ items }) => items) ?? [];
  const { ratingAverage, ratingCount } = product;

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2
          id="reviews-heading"
          className="font-title text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.95] font-black"
        >
          Reviews
        </h2>
        {ratingAverage !== null && (
          <p className="flex items-center gap-2 text-lg font-semibold">
            <RatingStars rating={ratingAverage} />
            {ratingAverage} of 5, {formatCount(ratingCount, 'review')}
          </p>
        )}
      </div>

      <div className="mt-5 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <div className="lg:order-2">
          <OwnReviewBox productId={product.id} />
        </div>
        <div>
          {error ? (
            <ErrorNotice error={error} onRetry={() => void refetch()} />
          ) : data && reviews.length === 0 ? (
            <p className="text-lg">No reviews yet.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-base-300 border-t-3 border-base-content">
              {reviews.map(({ id, rating, text, customerName, date }) => (
                <li key={id} className="flex flex-col gap-2 py-5">
                  <RatingStars rating={rating} />
                  {text && <p className="max-w-prose text-lg leading-snug">{text}</p>}
                  <p className="text-sm">
                    <span className="font-semibold">{customerName ?? 'A customer'}</span>
                    <span className="text-base-content/75">, {formatDate(date)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
          {hasNextPage && (
            <button
              type="button"
              className="btn mt-2"
              disabled={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
            >
              {isFetchingNextPage && <span className="loading loading-sm loading-spinner" />}
              Show more reviews
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
