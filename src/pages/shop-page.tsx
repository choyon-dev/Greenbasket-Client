import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { Sheet } from '@/components/sheet';
import { useCategories, useProducts } from '@/features/catalogue/catalogue-api';
import { ProductCard } from '@/features/catalogue/product-card';
import { CategoryChips } from '@/features/shop/category-chips';
import { FilterPanel } from '@/features/shop/filter-panel';
import {
  changeShopFilters,
  countPanelFilters,
  hasAnyFilter,
  NO_FILTERS,
  SHOP_PAGE_SIZE,
  toProductQuery,
  writeShopFilters,
  type ShopFilters,
} from '@/features/shop/shop-filters';
import { ShopPagination } from '@/features/shop/shop-pagination';
import { SortSelect } from '@/features/shop/sort-select';
import { useShopFilters } from '@/features/shop/use-shop-filters';
import { PageTitle } from '@/features/store/page-title';
import { useGround } from '@/layouts/shop/ground';
import { formatCount } from '@/lib/format';

const SIDE = 'px-4 sm:px-6';
const WIDTH = `mx-auto w-full max-w-[86rem] ${SIDE}`;
const GRID =
  'grid grid-cols-1 gap-x-3 min-[360px]:grid-cols-2 gap-y-14 pt-12 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-18 sm:pt-16 xl:grid-cols-4';

function ProductsSkeleton() {
  return (
    <div role="status" className={GRID}>
      <span className="sr-only">Loading products</span>
      {Array.from({ length: SHOP_PAGE_SIZE / 3 }, (_, index) => (
        <div key={index} className="h-80 skeleton rounded-box" />
      ))}
    </div>
  );
}

function SearchNote({ filters }: { filters: ShopFilters }) {
  if (!filters.search) return null;
  return (
    <p className="mt-3 flex flex-wrap items-center gap-2 text-lg">
      Results for <q className="font-semibold">{filters.search}</q>
      <Link
        to={`?${writeShopFilters(changeShopFilters(filters, { search: '' })).toString()}`}
        aria-label={`Remove the search for ${filters.search}`}
        className="btn btn-circle size-9 min-h-9 btn-ghost"
        preventScrollReset
      >
        <X aria-hidden="true" className="size-5" />
      </Link>
    </p>
  );
}

/** Every product a customer may buy, with the filters and the page in the address. */
export function ShopPage() {
  const { filters, showFilters } = useShopFilters();
  const { data: categories } = useCategories();
  const { data, error, refetch, isPlaceholderData } = useProducts(toProductQuery(filters));
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const bandRef = useRef<HTMLDivElement>(null);

  const category = categories?.find(({ slug }) => slug === filters.category);
  useGround(category?.colour, bandRef);

  // An address with a page after the last one, as after a product sold out, shows the last page.
  const totalPages = data?.meta.totalPages ?? 0;
  useEffect(() => {
    if (totalPages > 0 && filters.page > totalPages) {
      showFilters({ ...filters, page: totalPages }, { replace: true });
    }
  }, [filters, totalPages, showFilters]);

  const panelCount = countPanelFilters(filters);
  const total = data?.meta.totalItems;

  return (
    <>
      <PageTitle title={category?.name ?? 'Shop'} />
      <div
        ref={bandRef}
        data-aisle={category?.colour}
        className={`pt-4 pb-6 lg:pt-8 lg:pb-10 ${category ? 'surface-aisle' : ''}`}
      >
        <div className={WIDTH}>
          <h1 className="font-title text-[clamp(3rem,9vw,7rem)] leading-[0.9] font-black break-words">
            {category?.name ?? 'Shop'}
          </h1>
          {category?.description && (
            <p className="mt-2 max-w-prose text-lg">{category.description}</p>
          )}
          <SearchNote filters={filters} />
        </div>
      </div>

      {categories && categories.length > 0 && (
        <div className="mx-auto mt-4 w-full max-w-[86rem]">
          <CategoryChips categories={categories} filters={filters} />
        </div>
      )}

      <div className={`${WIDTH} mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2`}>
        <p aria-live="polite" className="font-semibold whitespace-nowrap tabular-nums">
          {total !== undefined && formatCount(total, 'product')}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn h-11 bg-base-200 lg:hidden"
            onClick={() => setIsSheetOpen(true)}
          >
            <SlidersHorizontal aria-hidden="true" className="size-5" />
            Filters
            {panelCount > 0 && <span className="badge badge-sm">{panelCount}</span>}
          </button>
          <SortSelect
            sort={filters.sort}
            onChange={(sort) => showFilters(changeShopFilters(filters, { sort }))}
          />
        </div>
      </div>

      <div className={`${WIDTH} flex gap-10 pb-16 lg:pb-24`}>
        <aside aria-label="Filters" className="hidden w-64 shrink-0 pt-16 lg:block">
          <FilterPanel filters={filters} onChange={showFilters} />
        </aside>

        <section aria-label="Products" className="min-w-0 flex-1">
          {error ? (
            <div className="pt-10">
              <ErrorNotice error={error} onRetry={() => void refetch()} />
            </div>
          ) : !data ? (
            <ProductsSkeleton />
          ) : data.items.length === 0 ? (
            hasAnyFilter(filters) ? (
              <EmptyState
                title="Nothing matches"
                description="Try another word, or fewer filters."
                action={
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => showFilters(changeShopFilters(filters, NO_FILTERS))}
                  >
                    Clear all filters
                  </button>
                }
              />
            ) : (
              <EmptyState
                title="No products yet"
                description="The shop is filling its shelves. Please look again soon."
              />
            )
          ) : (
            <>
              <ul
                aria-busy={isPlaceholderData}
                className={`${GRID} transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}
              >
                {data.items.map((product) => (
                  <ProductCard key={product.id} product={product} headingLevel="h2" isCompact />
                ))}
              </ul>
              <div className="mt-12">
                <ShopPagination filters={filters} totalPages={data.meta.totalPages} />
              </div>
            </>
          )}
        </section>
      </div>

      {isSheetOpen && (
        <Sheet title="Filters" onClose={() => setIsSheetOpen(false)}>
          <FilterPanel filters={filters} onChange={showFilters} />
          <button
            type="button"
            className="btn mt-auto w-full btn-primary [margin-block-start:max(2rem,auto)]"
            onClick={() => setIsSheetOpen(false)}
          >
            {total === undefined ? 'Show products' : `Show ${formatCount(total, 'product')}`}
          </button>
        </Sheet>
      )}
    </>
  );
}
