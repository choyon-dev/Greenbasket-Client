import { Heart } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { useCartOwner } from '@/features/cart/use-cart';
import { getLoginPath } from '@/features/session/return-path';
import { useToggleWishlist, useWishlistIds } from './wishlist-api';

interface WishlistButtonProps {
  productId: string;
  productName: string;
  className?: string;
  /** With words, for the product page. Cards show only the heart. */
  isLabelled?: boolean;
}

const ICON_LOOK =
  'btn btn-circle btn-sm border-0 bg-base-100/90 text-base-content shadow-sm hover:bg-base-100';
const LABELLED_LOOK =
  'btn min-h-11 w-fit gap-2 border-0 bg-base-100/90 text-base-content hover:bg-base-100';

/** Saves a product for later. Guests are asked to sign in; staff have no list. */
export function WishlistButton({
  productId,
  productName,
  className = '',
  isLabelled = false,
}: WishlistButtonProps) {
  const { kind } = useCartOwner();
  const { pathname, search } = useLocation();
  const { data: ids } = useWishlistIds();
  const toggle = useToggleWishlist();

  if (kind === 'staff' || kind === 'loading') return null;
  // A heart on every card would only lead guests to sign in, so they see it on the product page.
  if (kind === 'guest' && !isLabelled) return null;
  const look = `${isLabelled ? LABELLED_LOOK : ICON_LOOK} ${className}`;

  if (kind === 'guest') {
    return (
      <Link
        to={getLoginPath(pathname + search)}
        aria-label={isLabelled ? undefined : `Sign in to save ${productName}`}
        className={look}
      >
        <Heart aria-hidden="true" className="size-4" />
        {isLabelled && 'Sign in to save'}
      </Link>
    );
  }

  const isSaved = ids?.includes(productId) ?? false;
  return (
    <button
      type="button"
      aria-label={isLabelled ? undefined : `Save ${productName}`}
      aria-pressed={isSaved}
      className={look}
      onClick={() => toggle.mutate({ productId, isSaved: !isSaved })}
    >
      <Heart aria-hidden="true" className={`size-4 ${isSaved ? 'fill-error text-error' : ''}`} />
      {isLabelled && 'Save for later'}
    </button>
  );
}
