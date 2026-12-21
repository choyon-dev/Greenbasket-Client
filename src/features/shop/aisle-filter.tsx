import { useId } from 'react';
import { Link } from 'react-router';
import type { Category } from '@/features/catalogue/catalogue-api';
import { changeShopFilters, writeShopFilters, type ShopFilters } from './shop-filters';

interface AisleFilterProps {
  /** The active categories, as the dashboard keeps them. */
  categories: Category[];
  filters: ShopFilters;
  /** A list on the side of a computer, chips that wrap in the sheet of a phone. */
  layout: 'list' | 'chips';
}

const LAYOUTS = {
  list: {
    list: 'flex flex-col',
    link: 'min-h-11 rounded-field px-3 aria-[current=page]:bg-base-200',
  },
  chips: {
    list: 'flex flex-wrap gap-2',
    link: 'min-h-11 rounded-full bg-base-200 px-4 aria-[current=page]:bg-base-content aria-[current=page]:text-base-100',
  },
};

/**
 * One link for every aisle, so each has its own address. Only the categories that the server sends
 * show here: an aisle switched off or deleted in the dashboard is gone.
 */
export function AisleFilter({ categories, filters, layout }: AisleFilterProps) {
  // The panel shows twice on a page: on the side and in the sheet.
  const headingId = useId();
  const styles = LAYOUTS[layout];
  const getPath = (category: string | undefined) =>
    `?${writeShopFilters(changeShopFilters(filters, { category })).toString()}`;
  const aisles = [
    { key: 'all', slug: undefined, name: 'All aisles', colour: undefined },
    ...categories.map(({ id, slug, name, colour }) => ({ key: id, slug, name, colour })),
  ];

  return (
    <nav aria-labelledby={headingId}>
      <h2 id={headingId} className="mb-2 font-bold">
        Aisles
      </h2>
      <ul className={styles.list}>
        {aisles.map(({ key, slug, name, colour }) => (
          <li key={key} data-aisle={colour}>
            <Link
              to={getPath(slug)}
              aria-current={filters.category === slug ? 'page' : undefined}
              className={`flex items-center gap-2.5 font-semibold aria-[current=page]:font-bold ${styles.link}`}
              preventScrollReset
            >
              <span
                aria-hidden="true"
                className={`size-3 shrink-0 rounded-full ${colour ? 'bg-(--aisle-ground)' : 'border-2 border-current'}`}
              />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
