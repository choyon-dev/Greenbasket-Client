import { Link } from 'react-router';
import type { Category } from '@/features/catalogue/catalogue-api';
import { changeShopFilters, writeShopFilters, type ShopFilters } from './shop-filters';

interface CategoryChipsProps {
  categories: Category[];
  filters: ShopFilters;
}

const CHIP = 'flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold whitespace-nowrap';

/** One chip for every aisle, in its colour. A phone swipes them. */
export function CategoryChips({ categories, filters }: CategoryChipsProps) {
  const getPath = (category: string | undefined) =>
    `?${writeShopFilters(changeShopFilters(filters, { category })).toString()}`;

  return (
    <nav aria-label="Aisles">
      <ul className="swipe-row scroll-px-4 gap-2 px-4 py-1 sm:scroll-px-6 sm:px-6 lg:flex-wrap lg:overflow-visible">
        <li>
          <Link
            to={getPath(undefined)}
            aria-current={filters.category === undefined ? 'page' : undefined}
            className={`${CHIP} bg-base-200 aria-[current=page]:bg-base-content aria-[current=page]:text-base-100`}
            preventScrollReset
          >
            All aisles
          </Link>
        </li>
        {categories.map(({ id, name, slug, colour }) => {
          const isOpen = filters.category === slug;
          return (
            <li key={id} data-aisle={colour}>
              <Link
                to={getPath(slug)}
                aria-current={isOpen ? 'page' : undefined}
                className={`${CHIP} ${isOpen ? 'surface-aisle' : 'bg-base-200'}`}
                preventScrollReset
              >
                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full bg-(--aisle-ground) ${isOpen ? 'outline-2 outline-current' : ''}`}
                />
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
