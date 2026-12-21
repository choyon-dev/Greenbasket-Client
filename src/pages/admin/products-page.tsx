import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { DataList } from '@/components/data-list';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { FilterBar, FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { SearchInput } from '@/components/search-input';
import { useAdminCategories } from '@/features/categories/categories-api';
import { getTreeLabel, sortAsTree } from '@/features/catalogue/category-tree';
import { BulkActions } from '@/features/products/bulk-actions';
import { PublishSwitch } from '@/features/products/publish-switch';
import { StockLabel, VisibilityLabel } from '@/features/products/product-labels';
import { ProductPrice } from '@/features/products/product-price';
import {
  STOCK_STATUS_LABELS,
  useAdminProducts,
  type AdminProduct,
} from '@/features/products/products-api';
import { useCan } from '@/features/session/permissions';
import { formatDate, formatNumber } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const FILTERS = ['search', 'categoryId', 'stockStatus', 'isArchived', 'sort'] as const;

const SORT_LABELS = {
  name: 'Name',
  price_asc: 'Lowest price',
  price_desc: 'Highest price',
  stock_asc: 'Lowest stock',
  stock_desc: 'Highest stock',
};

export function ProductsPage() {
  const { filters, page, changeFilters, clearFilters, changePage } = useUrlFilters(FILTERS);
  const products = useAdminProducts({ ...filters, page });
  const { data: categories = [] } = useAdminCategories();
  // The full name, such as "Rice & Grains › Rice", in the order of the tree.
  const categoryNames = Object.fromEntries(
    sortAsTree(categories).map((category) => [category.id, getTreeLabel(category, categories)]),
  );

  const can = useCan();
  const newLink = can('catalogue.edit') && (
    <Link to="/admin/products/new" className="btn btn-primary">
      <Plus aria-hidden="true" className="size-5" />
      New product
    </Link>
  );
  const canEdit = can('catalogue.edit');
  const isArchive = filters.isArchived === 'true';
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // Only products that are on the screen can be changed, so nothing happens unseen.
  const visibleIds = products.data?.items.map(({ id }) => id) ?? [];
  const selection = selectedIds.filter((id) => visibleIds.includes(id));
  const isAllSelected = visibleIds.length > 0 && selection.length === visibleIds.length;

  const renderSelect = (product: AdminProduct) => (
    <input
      type="checkbox"
      aria-label={`Select ${product.name}`}
      // Above the click area that covers the row.
      className="checkbox relative z-1 checkbox-primary"
      checked={selection.includes(product.id)}
      onChange={(event) =>
        setSelectedIds(
          event.target.checked
            ? [...selection, product.id]
            : selection.filter((id) => id !== product.id),
        )
      }
    />
  );
  const renderPrice = ({ currentPrice, ...product }: AdminProduct) => (
    <div>
      <ProductPrice {...product} sellingPrice={currentPrice} />
      {currentPrice !== product.sellingPrice && (
        <p className="text-sm text-base-content/75">Offer is not running</p>
      )}
      {currentPrice < product.regularPrice && product.offerUntil && (
        <p className="text-sm text-base-content/75">Until {formatDate(product.offerUntil)}</p>
      )}
    </div>
  );
  const renderVisibility = (product: AdminProduct) => (
    <div className="flex items-center gap-3">
      {canEdit && !product.isArchived && <PublishSwitch product={product} />}
      <VisibilityLabel product={product} />
    </div>
  );
  const renderName = (product: AdminProduct) => (
    <div className="flex items-center gap-3">
      <ProductThumbnail name={product.name} imageUrl={product.images[0]?.url ?? null} />
      <div>
        <Link to={`/admin/products/${product.id}`} className={ROW_ACTION_CLASSES}>
          {product.name}
        </Link>
        <p className="text-sm text-base-content/75">{product.unit}</p>
      </div>
    </div>
  );
  const renderStock = (product: AdminProduct) => (
    <span className="flex items-center gap-3">
      <span className="min-w-8 text-right tabular-nums">{formatNumber(product.stock)}</span>
      <StockLabel status={product.stockStatus} />
    </span>
  );

  return (
    <>
      <PageHeader title="Products" action={newLink} />
      <section
        aria-label="Product list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <FilterBar
          hasFilters={Object.values(filters).some(Boolean)}
          onClear={clearFilters}
          search={
            <SearchInput
              label="Search products"
              placeholder="Name or SKU"
              value={filters.search}
              onChange={(search) => changeFilters({ search })}
            />
          }
        >
          <FilterSelect
            label="Category"
            allLabel="All categories"
            options={categoryNames}
            value={filters.categoryId}
            onChange={(categoryId) => changeFilters({ categoryId })}
          />
          <FilterSelect
            label="Stock"
            allLabel="Any stock"
            options={{ ...STOCK_STATUS_LABELS, needs_restock: 'Low or out of stock' }}
            value={filters.stockStatus}
            onChange={(stockStatus) => changeFilters({ stockStatus })}
          />
          <FilterSelect
            label="Archive"
            allLabel="Current products"
            options={{ true: 'Archived products' }}
            value={filters.isArchived}
            onChange={(isArchived) => changeFilters({ isArchived })}
          />
          <FilterSelect
            label="Sort"
            allLabel="Newest first"
            options={SORT_LABELS}
            value={filters.sort}
            onChange={(sort) => changeFilters({ sort })}
          />
        </FilterBar>

        {canEdit && visibleIds.length > 0 && (
          <label className="flex items-center gap-3 self-start">
            <input
              type="checkbox"
              className="checkbox checkbox-primary"
              checked={isAllSelected}
              onChange={() => setSelectedIds(isAllSelected ? [] : visibleIds)}
            />
            Select all on this page
          </label>
        )}
        {selection.length > 0 && (
          <BulkActions
            ids={selection}
            isArchive={isArchive}
            categories={categories}
            onDone={() => setSelectedIds([])}
          />
        )}

        <DataList
          query={products}
          name="products"
          empty={{
            title: 'No products found',
            description: 'Try fewer filters, or add a new product.',
            action: newLink,
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <DataTable
              items={items}
              getKey={({ id }) => id}
              columns={[
                ...(canEdit ? [{ title: 'Select', render: renderSelect }] : []),
                { title: 'Product', render: renderName },
                {
                  title: 'Category',
                  render: ({ categoryId }) => categoryNames[categoryId] ?? '',
                },
                { title: 'Price', render: renderPrice },
                { title: 'Stock', render: renderStock },
                {
                  title: 'Visibility',
                  render: renderVisibility,
                },
              ]}
              renderCard={(product) => (
                <>
                  <div className="flex items-start justify-between gap-3">
                    {renderName(product)}
                    {canEdit && renderSelect(product)}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {renderPrice(product)}
                    {renderStock(product)}
                  </div>
                  {renderVisibility(product)}
                </>
              )}
            />
          )}
        </DataList>
      </section>
    </>
  );
}
