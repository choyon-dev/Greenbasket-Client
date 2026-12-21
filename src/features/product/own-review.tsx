import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { RatingStars } from '@/components/rating-stars';
import { getLoginPath } from '@/features/session/return-path';
import { useCurrentUser } from '@/features/session/use-current-user';
import { useOwnReview, type OwnReview } from './product-reviews-api';
import { ReviewForm } from './review-form';

const STATUS_TEXTS: Record<NonNullable<OwnReview['review']>['status'], string> = {
  waiting: 'The shop reads it before it shows here.',
  approved: 'It shows below.',
  rejected: 'The shop did not show it. You can change it.',
};

const BOX = 'rounded-box bg-base-200 p-5 lg:p-6';

/** What this customer wrote, the way to write it, or why that is not possible yet. */
export function OwnReviewBox({ productId }: { productId: string }) {
  const { pathname } = useLocation();
  const { data: user } = useCurrentUser();
  const isCustomer = user?.role === 'customer';
  const { data } = useOwnReview(productId, { enabled: isCustomer });
  const [isWriting, setIsWriting] = useState(false);

  if (user === null) {
    return (
      <p className={BOX}>
        Bought this?{' '}
        <Link
          to={getLoginPath(`${pathname}#reviews`)}
          className="font-semibold underline underline-offset-4"
        >
          Sign in to write a review
        </Link>
        .
      </p>
    );
  }
  if (!isCustomer || !data) return null;

  const { canReview, review } = data;
  if (isWriting) {
    return (
      <div className={BOX}>
        <h3 className="mb-3 text-xl font-bold">
          {review ? 'Change your review' : 'Write a review'}
        </h3>
        <ReviewForm productId={productId} review={review} onDone={() => setIsWriting(false)} />
      </div>
    );
  }
  if (review) {
    return (
      <div role="status" className={`${BOX} flex flex-col gap-2`}>
        <h3 className="text-xl font-bold">Your review</h3>
        <RatingStars rating={review.rating} />
        {review.text && <p className="max-w-prose">{review.text}</p>}
        <p className="font-semibold">{STATUS_TEXTS[review.status]}</p>
        {canReview && (
          <button type="button" className="btn mt-1 w-fit" onClick={() => setIsWriting(true)}>
            Change review
          </button>
        )}
      </div>
    );
  }
  if (!canReview) {
    return <p className={BOX}>You can review this product once it was delivered to you.</p>;
  }
  return (
    <div className={`${BOX} flex flex-wrap items-center justify-between gap-3`}>
      <p className="font-semibold">You bought this. How was it?</p>
      <button type="button" className="btn btn-primary" onClick={() => setIsWriting(true)}>
        Write a review
      </button>
    </div>
  );
}
