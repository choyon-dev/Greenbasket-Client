import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { DataList } from '@/components/data-list';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { FilterBar, FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { SearchInput } from '@/components/search-input';
import { useAdminCategories } from '@/features/categories/categories-api';
import { StockLabel, VisibilityLabel } from '@/features/products/product-labels';
import { ProductPrice } from '@/features/products/product-price';
import {
  STOCK_STATUS_LABELS,
  useAdminProducts,
  type AdminProduct,
} from '@/features/products/products-api';
import { useCan } from '@/features/session/permissions';
import { formatNumber } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const FILTERS = ['search', 'categoryId', 'stockStatus', 'isArchived'] as const;

export function ProductsPage() {
  const { filters, page, changeFilters, clearFilters, changePage } = useUrlFilters(FILTERS);
  const products = useAdminProducts({ ...filters, page });
  const { data: categories = [] } = useAdminCategories();
  const categoryNames = Object.fromEntries(categories.map(({ id, name }) => [id, name]));

  const can = useCan();
  const newLink = can('catalogue.edit') && (
    <Link to="/admin/products/new" className="btn btn-primary">
      <Plus aria-hidden="true" className="size-5" />
      New product
    </Link>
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
        </FilterBar>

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
                { title: 'Product', render: renderName },
                {
                  title: 'Category',
                  render: ({ categoryId }) => categoryNames[categoryId] ?? '',
                },
                { title: 'Price', render: (product) => <ProductPrice {...product} /> },
                { title: 'Stock', render: renderStock },
                {
                  title: 'Visibility',
                  render: (product) => <VisibilityLabel product={product} />,
                },
              ]}
              renderCard={(product) => (
                <>
                  <div className="flex items-start justify-between gap-3">
                    {renderName(product)}
                    <VisibilityLabel product={product} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <ProductPrice {...product} />
                    {renderStock(product)}
                  </div>
                </>
              )}
            />
          )}
        </DataList>
      </section>
    </>
  );
}
