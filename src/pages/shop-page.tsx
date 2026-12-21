import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { Sheet } from '@/components/sheet';
import { useCategories, useProducts, type Product } from '@/features/catalogue/catalogue-api';
import { getAncestors, getCategoryPath } from '@/features/catalogue/category-tree';
import { ProductCard } from '@/features/catalogue/product-card';
import { useCategoryPage } from '@/features/shop/category-page-api';
import { CategoryTiles } from '@/features/shop/category-tiles';
import { FilterPanel } from '@/features/shop/filter-panel';
import { ShopBand, type Crumb } from '@/features/shop/shop-band';
import {
  changeShopFilters,
  countPanelFilters,
  findAisle,
  getShopHref,
  hasAnyFilter,
  NO_FILTERS,
  SHOP_PAGE_SIZE,
  toProductQuery,
  type ShopFilters,
} from '@/features/shop/shop-filters';
import { ShopPagination } from '@/features/shop/shop-pagination';
import { SortSelect } from '@/features/shop/sort-select';
import { useShopFilters } from '@/features/shop/use-shop-filters';
import { PageTitle } from '@/features/store/page-title';
import { useGround } from '@/layouts/shop/ground';

const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';
const GRID =
  'grid grid-cols-1 gap-x-3 min-[360px]:grid-cols-2 gap-y-14 pt-12 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-18 sm:pt-16 xl:grid-cols-4';
const SECTION_HEADING = 'font-title text-[clamp(2.2rem,4vw,3.5rem)] leading-[0.95] font-black';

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
        to={getShopHref(changeShopFilters(filters, { search: '' }))}
        aria-label={`Remove the search for ${filters.search}`}
        className="btn btn-circle size-9 min-h-9 btn-ghost"
        preventScrollReset
      >
        <X aria-hidden="true" className="size-5" />
      </Link>
    </p>
  );
}

/** Products chosen in the dashboard, first on the page of a category. */
function Picks({ name, products }: { name: string; products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="picks-heading" className="mt-10 lg:mt-14">
      <h2 id="picks-heading" className={`${WIDTH} ${SECTION_HEADING}`}>
        Picks of {name}
      </h2>
      <ul className="mt-2 swipe-row scroll-px-4 gap-3 px-4 pt-14 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 xl:mx-auto xl:grid xl:max-w-[86rem] xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} className="w-48 xl:w-auto" />
        ))}
      </ul>
    </section>
  );
}

/**
 * The shop, and the page of each category: `/shop/rice-grains/rice`. The category is the path and
 * the other filters the query of the address. Only the list loads again when they change.
 */
export function ShopPage() {
  const navigate = useNavigate();
  const { filters: asked, legacySlug, showFilters } = useShopFilters();
  const { data: categories } = useCategories();
  const { filters, isAisleMissing, movedTo } = findAisle(asked, legacySlug, categories);
  const { data: page } = useCategoryPage(filters.category);
  const { data, error, refetch, isPlaceholderData } = useProducts(toProductQuery(filters));
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const bandRef = useRef<HTMLDivElement>(null);

  // An old link, or an address from before the category moved, takes its right place.
  useEffect(() => {
    if (movedTo) void navigate(movedTo, { replace: true });
  }, [movedTo, navigate]);

  const category = categories?.find(({ path }) => path === filters.category);
  useGround(category?.colour, bandRef);

  // An address with a page after the last one, as after a product sold out, shows the last page.
  const totalPages = data?.meta.totalPages ?? 0;
  useEffect(() => {
    if (totalPages > 0 && filters.page > totalPages) {
      showFilters({ ...filters, page: totalPages }, { replace: true });
    }
  }, [filters, totalPages, showFilters]);

  const crumbs: Crumb[] = [
    { label: 'Home', to: '/' },
    ...(category
      ? [
          { label: 'Shop', to: '/shop' },
          ...getAncestors(category, categories ?? []).map(({ name, path }) => ({
            label: name,
            to: getCategoryPath(path),
          })),
        ]
      : []),
  ];
  const inside = (categories ?? []).filter(({ parentId }) => parentId === (category?.id ?? null));
  const details = page?.category.path === category?.path ? page : undefined;
  const panelCount = countPanelFilters(filters);

  return (
    <>
      <PageTitle
        title={details?.category.seoTitle ?? category?.name ?? 'Shop'}
        description={details?.category.seoDescription ?? category?.description}
      />
      <ShopBand
        ref={bandRef}
        title={category?.name ?? 'Shop'}
        colour={category?.colour}
        crumbs={crumbs}
        headline={details?.category.headline}
        description={category?.description}
        imageUrl={category?.imageUrl}
      >
        {isAisleMissing && (
          <p role="status" className="mt-3 text-lg">
            That aisle is no longer in the shop. Here is everything else.
          </p>
        )}
        <SearchNote filters={filters} />
      </ShopBand>

      <CategoryTiles
        heading={category ? `Inside ${category.name}` : 'Aisles'}
        categories={inside}
      />
      {category && details && <Picks name={category.name} products={details.picks} />}

      <div className={`${WIDTH} mt-8`}>
        <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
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
        <aside aria-label="Filters" className="hidden w-64 shrink-0 pt-6 lg:block">
          <FilterPanel filters={filters} onChange={showFilters} categories={categories ?? []} />
        </aside>

        <section aria-labelledby="products-heading" className="min-w-0 flex-1">
          <h2 id="products-heading" className="sr-only">
            Products
          </h2>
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
                  <ProductCard key={product.id} product={product} headingLevel="h3" isCompact />
                ))}
              </ul>
              <div className="mt-12">
                <ShopPagination filters={filters} totalPages={data.meta.totalPages} />
              </div>
            </>
          )}
        </section>
      </div>

      {category && details?.category.about && (
        <section aria-labelledby="about-heading" className={`${WIDTH} pb-16 lg:pb-24`}>
          <h2 id="about-heading" className={SECTION_HEADING}>
            About {category.name}
          </h2>
          <p className="mt-4 max-w-prose text-lg whitespace-pre-line">{details.category.about}</p>
        </section>
      )}

      {isSheetOpen && (
        <Sheet title="Filters" onClose={() => setIsSheetOpen(false)}>
          <FilterPanel filters={filters} onChange={showFilters} categories={categories ?? []} />
          <button
            type="button"
            className="btn mt-auto w-full btn-primary [margin-block-start:max(2rem,auto)]"
            onClick={() => setIsSheetOpen(false)}
          >
            Show products
          </button>
        </Sheet>
      )}
    </>
  );
}
