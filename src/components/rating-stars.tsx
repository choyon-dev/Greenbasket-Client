import { Star } from 'lucide-react';

const MAX_RATING = 5;

export function RatingStars({ rating }: { rating: number }) {
  return (
    <span
      role="img"
      aria-label={`${rating} of ${MAX_RATING} stars`}
      className="inline-flex gap-0.5"
    >
      {Array.from({ length: MAX_RATING }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`size-5 ${index < Math.round(rating) ? 'fill-secondary text-base-content' : 'text-base-content/40'}`}
          strokeWidth={1.25}
        />
      ))}
    </span>
  );
}
