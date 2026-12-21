import { useId } from 'react';
import { Link } from 'react-router';
import type { Category } from '@/features/catalogue/catalogue-api';
import { changeShopFilters, getShopHref, type ShopFilters } from './shop-filters';

interface AisleFilterProps {
  /** The categories that the shop shows, as the dashboard keeps them. */
  categories: Category[];
  filters: ShopFilters;
}

const LINK =
  'flex min-h-11 items-center gap-2.5 rounded-field px-3 font-semibold aria-[current=page]:bg-base-200 aria-[current=page]:font-bold';

/** True for the open category and every category above it. */
const isOnOpenWay = (path: string, openPath: string | undefined) =>
  openPath !== undefined && (openPath === path || openPath.startsWith(`${path}/`));

function Branch({
  parentId,
  categories,
  filters,
}: {
  parentId: string | null;
  categories: Category[];
  filters: ShopFilters;
}) {
  const children = categories.filter((category) => category.parentId === parentId);
  if (children.length === 0) return null;
  return (
    <ul
      className={
        parentId === null ? 'flex flex-col' : 'ml-4 flex flex-col border-l border-base-300 pl-2'
      }
    >
      {children.map(({ id, name, path, colour }) => (
        <li key={id} data-aisle={colour}>
          <Link
            to={getShopHref(changeShopFilters(filters, { category: path }))}
            aria-current={filters.category === path ? 'page' : undefined}
            className={LINK}
            preventScrollReset
          >
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-(--aisle-ground)" />
            {name}
          </Link>
          {/* Only the branch of the open category unfolds. */}
          {isOnOpenWay(path, filters.category) && (
            <Branch parentId={id} categories={categories} filters={filters} />
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * The tree of categories, with one link for each, so each has its own address. An aisle that the
 * dashboard switched off or deleted is gone, with everything inside it.
 */
export function AisleFilter({ categories, filters }: AisleFilterProps) {
  // The panel shows twice on a page: on the side and in the sheet.
  const headingId = useId();
  return (
    <nav aria-labelledby={headingId}>
      <h2 id={headingId} className="mb-2 font-bold">
        Aisles
      </h2>
      <Link
        to={getShopHref(changeShopFilters(filters, { category: undefined }))}
        aria-current={filters.category === undefined ? 'page' : undefined}
        className={LINK}
        preventScrollReset
      >
        <span aria-hidden="true" className="size-3 shrink-0 rounded-full border-2 border-current" />
        All aisles
      </Link>
      <Branch parentId={null} categories={categories} filters={filters} />
    </nav>
  );
}
