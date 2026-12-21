import { useState } from 'react';
import type { Product } from '@/features/catalogue/catalogue-api';
import { ProductPicture } from '@/features/catalogue/product-picture';

interface Picture {
  url: string;
  isCutout: boolean;
}

/**
 * The picture without background first, as on the rest of the shop, then the photos. A file that
 * serves as both shows once.
 */
function getPictures({ cutoutUrl, images }: Product): Picture[] {
  return [
    ...(cutoutUrl ? [{ url: cutoutUrl, isCutout: true }] : []),
    ...images.filter(({ url }) => url !== cutoutUrl).map(({ url }) => ({ url, isCutout: false })),
  ];
}

const FRAME = 'h-[clamp(11rem,30dvh,22rem)] w-full lg:h-[clamp(24rem,56dvh,36rem)]';

export function ProductGallery({ product }: { product: Product }) {
  const pictures = getPictures(product);
  const [openIndex, setOpenIndex] = useState(0);
  const open = pictures[openIndex];

  return (
    <div className="flex flex-col items-center gap-3 lg:gap-4">
      {open ? (
        <img
          // A new element for each picture, so the old one never shows while the next loads.
          key={open.url}
          src={open.url}
          alt={product.images.find(({ url }) => url === open.url)?.alt ?? ''}
          className={`${FRAME} ${open.isCutout ? 'object-contain drop-shadow-[0_1.5rem_1.25rem_rgb(0_0_0/0.25)]' : 'rounded-box object-cover'}`}
        />
      ) : (
        <ProductPicture imageUrl={null} cutoutUrl={null} className="size-56" />
      )}
      {pictures.length > 1 && (
        <ul
          aria-label="Pictures"
          className="flex [&_button]:lg:size-16 flex-wrap justify-center gap-2"
        >
          {pictures.map(({ url, isCutout }, index) => (
            <li key={url}>
              <button
                type="button"
                aria-label={`Picture ${index + 1} of ${pictures.length}`}
                aria-pressed={index === openIndex}
                onClick={() => setOpenIndex(index)}
                className="grid size-12 cursor-pointer place-items-center rounded-field bg-(--aisle-ink)/10 p-1 outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-current"
              >
                <img
                  src={url}
                  alt=""
                  loading="lazy"
                  className={`size-full ${isCutout ? 'object-contain' : 'rounded-[calc(var(--radius-field)-0.25rem)] object-cover'}`}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
