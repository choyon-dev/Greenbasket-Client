import { ChevronRight, Star } from 'lucide-react';
import { Link } from 'react-router';
import { getProductPath, useCategories } from '@/features/catalogue/catalogue-api';
import type { HomeReview } from '@/features/content/use-home-page';
import { formatDate } from '@/lib/format';
import { SectionHeading, WIDTH } from './section-heading';

const MAX_RATING = 5;

function Stars({ rating }: { rating: number }) {
  return (
    <p className="flex gap-0.5">
      <span className="sr-only">
        Rated {rating} of {MAX_RATING}
      </span>
      {Array.from({ length: MAX_RATING }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          strokeWidth={1.25}
          className={`size-5 ${index < rating ? 'fill-secondary' : 'text-base-content/40'}`}
        />
      ))}
    </p>
  );
}

/** A quote mark in the colour of the aisle of the product, and the way to that product. */
function ReviewCard({ review }: { review: HomeReview }) {
  const { data: categories } = useCategories();
  const colour = categories?.find(({ id }) => id === review.product.categoryId)?.colour;
  const { rating, text, customerName, date, product } = review;

  return (
    <li
      data-aisle={colour}
      className="relative flex w-[min(82vw,22rem)] flex-col gap-3 rounded-box bg-base-200 p-5 lg:w-auto lg:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <Stars rating={rating} />
        <span
          aria-hidden="true"
          className="-mt-3 -mb-8 font-title text-7xl leading-none font-black text-(--aisle-ground,var(--color-base-300))"
        >
          “
        </span>
      </div>
      <blockquote className="line-clamp-6 text-lg leading-snug font-medium">{text}</blockquote>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 pt-2 text-sm">
        <p>
          <span className="font-semibold">{customerName ?? 'A customer'}</span>
          <span className="text-base-content/75">, {formatDate(date)}</span>
        </p>
        <Link
          to={getProductPath(product.slug)}
          className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
        >
          {product.name}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </li>
  );
}

interface ReviewsSectionProps {
  heading: string;
  items: HomeReview[];
  summary: { average: number; count: number } | null;
}

/** Real reviews that the store approved. The server leaves this out while there are too few. */
export function ReviewsSection({ heading, items, summary }: ReviewsSectionProps) {
  return (
    <section>
      <div className={`${WIDTH} flex flex-wrap items-end justify-between gap-x-6 gap-y-2`}>
        <SectionHeading>{heading}</SectionHeading>
        {summary && (
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Star aria-hidden="true" className="size-6 fill-secondary" strokeWidth={1.25} />
            {summary.average} of {MAX_RATING}, from {summary.count} reviews
          </p>
        )}
      </div>
      {/* One row that people swipe on a phone, a grid on a computer. */}
      <ul className="mt-5 swipe-row scroll-px-4 gap-3 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:mx-auto lg:mt-8 lg:grid lg:max-w-[86rem] lg:grid-cols-3 lg:gap-4">
        {items.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </ul>
    </section>
  );
}
