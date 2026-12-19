interface ProductThumbnailProps {
  name: string;
  imageUrl: string | null;
  className?: string;
}

const TINTS = ['bg-tint-mint', 'bg-tint-butter', 'bg-tint-peach', 'bg-tint-plum', 'bg-tint-sky'];

/** The same product always gets the same colour. */
function getTint(name: string): string {
  const sum = [...name].reduce((total, letter) => total + (letter.codePointAt(0) ?? 0), 0);
  return TINTS[sum % TINTS.length] ?? 'bg-tint-mint';
}

/** A small picture, or the first letter when the product has none. The name is always next to it. */
export function ProductThumbnail({ name, imageUrl, className = 'size-10' }: ProductThumbnailProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        className={`${className} shrink-0 rounded-full bg-base-200 object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${className} ${getTint(name)} grid shrink-0 place-items-center rounded-full text-sm font-semibold text-base-content`}
    >
      {name.charAt(0)}
    </span>
  );
}
