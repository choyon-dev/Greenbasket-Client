import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { getPageNumbers, writeShopFilters, type ShopFilters } from './shop-filters';

const STEP = 'btn btn-circle size-11 btn-ghost';

/** Real links, so that each page has its own address and opens in a new tab too. */
export function ShopPagination({
  filters,
  totalPages,
}: {
  filters: ShopFilters;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const { page } = filters;
  const getPath = (number: number) =>
    `?${writeShopFilters({ ...filters, page: number }).toString()}`;

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-1">
      {page > 1 && (
        <Link to={getPath(page - 1)} className={STEP} aria-label="Previous page">
          <ChevronLeft aria-hidden="true" className="size-5" />
        </Link>
      )}
      <ul className="flex items-center gap-1">
        {getPageNumbers(page, totalPages).map((number, index) =>
          number === null ? (
            <li key={`gap-${index}`} aria-hidden="true" className="w-6 text-center">
              …
            </li>
          ) : (
            <li key={number}>
              <Link
                to={getPath(number)}
                aria-current={number === page ? 'page' : undefined}
                aria-label={`Page ${number}`}
                className={`${STEP} tabular-nums aria-[current=page]:bg-base-content aria-[current=page]:text-base-100`}
              >
                {number}
              </Link>
            </li>
          ),
        )}
      </ul>
      {page < totalPages && (
        <Link to={getPath(page + 1)} className={STEP} aria-label="Next page">
          <ChevronRight aria-hidden="true" className="size-5" />
        </Link>
      )}
    </nav>
  );
}
