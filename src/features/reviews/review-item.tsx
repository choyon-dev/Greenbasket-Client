import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { RatingStars } from '@/components/rating-stars';
import { useCan } from '@/features/session/permissions';
import { formatDate } from '@/lib/format';
import { useDecideReview, type AdminReview, type ReviewStatus } from './reviews-api';

const STATUS_LABELS: Record<ReviewStatus, { text: string; tint: string }> = {
  waiting: { text: 'Waiting', tint: 'bg-tint-butter' },
  approved: { text: 'In the shop', tint: 'bg-tint-mint' },
  rejected: { text: 'Rejected', tint: 'bg-tint-peach' },
};

/** Staff decide about a review. They cannot change the words of a customer. */
export function ReviewItem({ review }: { review: AdminReview }) {
  const can = useCan();
  const decision = useDecideReview(review);
  const { text, tint } = STATUS_LABELS[review.status];
  const product = review.productName ?? 'Unknown product';
  const customer = review.customerName ?? 'Unknown customer';
  const about = `the review of ${product} by ${customer}`;

  return (
    <li className="flex flex-col gap-3 border-b border-base-300 py-5 first:pt-0 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to={`/admin/products/${review.productId}`} className="link font-semibold">
            {product}
          </Link>
          <p className="text-sm text-base-content/75">
            {can('customers.view') ? (
              <Link to={`/admin/customers?open=${review.customerId}`} className="link">
                {customer}
              </Link>
            ) : (
              customer
            )}
            , {formatDate(review.date)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${tint}`}>{text}</span>
      </div>
      <RatingStars rating={review.rating} />
      {review.text && <p className="max-w-3xl break-words whitespace-pre-line">{review.text}</p>}
      {decision.error && <ErrorNotice error={decision.error} />}
      <div className="flex gap-2">
        {review.status !== 'approved' && (
          <button
            type="button"
            aria-label={`Approve ${about}`}
            className="btn btn-primary"
            disabled={decision.isPending}
            onClick={() => decision.mutate('approved')}
          >
            Approve
          </button>
        )}
        {review.status !== 'rejected' && (
          <button
            type="button"
            aria-label={`Reject ${about}`}
            className="btn"
            disabled={decision.isPending}
            onClick={() => decision.mutate('rejected')}
          >
            Reject
          </button>
        )}
      </div>
    </li>
  );
}
