import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Category } from '@/features/catalogue/catalogue-api';
import { getCategoryPath } from '@/features/catalogue/category-tree';

interface CategoryTilesProps {
  heading: string;
  categories: Category[];
}

/** The categories inside the open one, or the aisles of the shop, each in its colour. */
export function CategoryTiles({ heading, categories }: CategoryTilesProps) {
  if (categories.length === 0) return null;
  return (
    <section aria-label={heading} className="mt-8 lg:mt-10">
      <h2 className="mx-auto w-full max-w-[86rem] px-4 text-2xl font-bold sm:px-6">{heading}</h2>
      {/* One row that people swipe on a phone, a grid on a computer. */}
      <ul className="mt-4 swipe-row scroll-px-4 gap-3 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:mx-auto lg:grid lg:max-w-[86rem] lg:grid-cols-4 lg:gap-4">
        {categories.map(({ id, name, path, colour, imageUrl }) => (
          <li key={id} data-aisle={colour} className="w-[min(70vw,16rem)] lg:w-auto">
            <Link
              to={getCategoryPath(path)}
              className="flex h-full min-h-28 surface-aisle items-end justify-between gap-3 overflow-hidden rounded-box p-4 focus-visible:-outline-offset-4"
            >
              <span className="flex flex-col gap-2">
                <span className="font-title text-[1.75rem] leading-none font-black break-words">
                  {name}
                </span>
                <ArrowRight aria-hidden="true" className="size-6" />
              </span>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt=""
                  loading="lazy"
                  className="size-20 shrink-0 object-contain"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
