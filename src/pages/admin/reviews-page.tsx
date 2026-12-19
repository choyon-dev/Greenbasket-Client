import { DataList } from '@/components/data-list';
import { PageHeader } from '@/components/page-header';
import { SegmentedControl } from '@/components/segmented-control';
import { ReviewItem } from '@/features/reviews/review-item';
import { useAdminReviews } from '@/features/reviews/reviews-api';
import { useUrlFilters } from '@/lib/use-url-filters';

const VIEWS = [
  { value: 'waiting', label: 'Waiting' },
  { value: 'approved', label: 'In the shop' },
  { value: 'rejected', label: 'Rejected' },
];

export function ReviewsPage() {
  const { filters, page, changeFilters, changePage } = useUrlFilters(['status']);
  const status = filters.status || 'waiting';
  const reviews = useAdminReviews({ status, page });

  return (
    <>
      <PageHeader
        title="Reviews"
        action={
          <SegmentedControl
            label="Show reviews"
            options={VIEWS}
            value={status}
            onChange={(value) => changeFilters({ status: value })}
          />
        }
      />
      <section aria-label="Review list" className="rounded-box bg-base-100 p-5 sm:p-6">
        <DataList
          query={reviews}
          name="reviews"
          empty={{
            title: status === 'waiting' ? 'No review is waiting' : 'No reviews here',
            description: 'Customers can review a product after it was delivered to them.',
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <ul>
              {items.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </ul>
          )}
        </DataList>
      </section>
    </>
  );
}
