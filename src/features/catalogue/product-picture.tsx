import { ShoppingBasket } from 'lucide-react';
import { useState } from 'react';

interface ProductPictureProps {
  imageUrl: string | null;
  cutoutUrl: string | null;
  /** Size and place. The picture fills this box. */
  className?: string;
  /** Pictures on the first screen load at once. */
  isUrgent?: boolean;
}

/**
 * A picture without background lies free. Any other picture is round, and a product without a
 * picture gets a drawing. The name of the product always stands next to it.
 */
export function ProductPicture({
  imageUrl,
  cutoutUrl,
  className = '',
  isUrgent = false,
}: ProductPictureProps) {
  const url = cutoutUrl ?? imageUrl;
  const [brokenUrl, setBrokenUrl] = useState<string>();

  if (!url || url === brokenUrl) {
    return (
      <span
        aria-hidden="true"
        className={`${className} grid place-items-center rounded-full bg-base-200 text-base-content/75`}
      >
        <ShoppingBasket className="size-2/5" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    <img
      src={url}
      alt=""
      loading={isUrgent ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={() => setBrokenUrl(url)}
      className={`${className} ${cutoutUrl ? 'object-contain' : 'rounded-full object-cover'}`}
    />
  );
}
