import { Star } from 'lucide-react';
import { useId, useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { MAX_REVIEW_LENGTH, useWriteReview, type OwnReview } from './product-reviews-api';

const RATINGS = [1, 2, 3, 4, 5] as const;
const RATING_WORDS = ['Poor', 'Not good', 'Fine', 'Good', 'Very good'] as const;

interface ReviewFormProps {
  productId: string;
  review: OwnReview['review'];
  /** A start for a new review, such as a draft from the assistant. */
  draft?: { rating: number | null; text: string };
  onDone: () => void;
}

/** One review per customer and product. Writing again changes it, and staff read it again. */
export function ReviewForm({ productId, review, draft, onDone }: ReviewFormProps) {
  const textId = useId();
  const ratingErrorId = useId();
  const [rating, setRating] = useState(review?.rating ?? draft?.rating ?? 0);
  const [text, setText] = useState(review?.text ?? draft?.text ?? '');
  const [isRatingMissing, setIsRatingMissing] = useState(false);
  const writeReview = useWriteReview(productId);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (rating === 0) {
          setIsRatingMissing(true);
          return;
        }
        writeReview.mutate({ rating, text: text.trim() }, { onSuccess: onDone });
      }}
    >
      <fieldset aria-describedby={isRatingMissing ? ratingErrorId : undefined}>
        <legend className="font-semibold">Your rating</legend>
        <div className="mt-1 flex gap-1">
          {RATINGS.map((value) => (
            <label
              key={value}
              className="cursor-pointer rounded-field p-1 has-focus-visible:outline-3 has-focus-visible:outline-base-content"
            >
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => {
                  setRating(value);
                  setIsRatingMissing(false);
                }}
                className="sr-only"
              />
              <span className="sr-only">
                {value} of 5, {RATING_WORDS[value - 1]}
              </span>
              <Star
                aria-hidden="true"
                strokeWidth={1.25}
                className={`size-9 ${value <= rating ? 'fill-secondary' : 'text-base-content/50'}`}
              />
            </label>
          ))}
        </div>
        {isRatingMissing && (
          <p id={ratingErrorId} role="alert" className="mt-1 text-sm font-semibold text-error">
            Choose from one to five stars.
          </p>
        )}
      </fieldset>
      <div>
        <label htmlFor={textId} className="font-semibold">
          What did you think? <span className="font-normal">(optional)</span>
        </label>
        <textarea
          id={textId}
          value={text}
          maxLength={MAX_REVIEW_LENGTH}
          rows={4}
          onChange={(event) => setText(event.target.value)}
          className="textarea mt-1 w-full rounded-field bg-base-100 text-base"
        />
        <p className="mt-1 text-sm text-base-content/75 tabular-nums">
          {text.length} of {MAX_REVIEW_LENGTH} characters
        </p>
      </div>
      {writeReview.error && <ErrorNotice error={writeReview.error} />}
      <button type="submit" className="btn w-fit btn-primary" disabled={writeReview.isPending}>
        {writeReview.isPending && <span className="loading loading-sm loading-spinner" />}
        {review ? 'Change review' : 'Send review'}
      </button>
    </form>
  );
}
