import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { OrderButtons } from '@/components/order-buttons';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { SearchInput } from '@/components/search-input';
import { useAdminProducts, type AdminProduct } from '@/features/products/products-api';
import { moveItem } from '@/lib/move-item';
import type { ChosenProduct } from './home-content-api';

const RESULT_COUNT = 5;

function toChosen({ id, name, unit, images, isPublished, isActive }: AdminProduct): ChosenProduct {
  // The server answers with the exact state after saving. It also knows hidden categories.
  return {
    id,
    name,
    unit,
    imageUrl: images[0]?.url ?? null,
    isVisible: isPublished && isActive,
  };
}

function ProductSearch({
  label,
  categoryId,
  categoryIds,
  chosenIds,
  onAdd,
}: {
  label: string;
  categoryId?: string;
  categoryIds?: string[];
  chosenIds: string[];
  onAdd: (product: ChosenProduct) => void;
}) {
  const [search, setSearch] = useState('');
  const { data } = useAdminProducts({ search, ...(categoryId && { categoryId }) });
  const results = data?.items
    .filter(({ id }) => !chosenIds.includes(id))
    .filter((product) => !categoryIds || categoryIds.includes(product.categoryId))
    .slice(0, RESULT_COUNT);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex">
        <SearchInput label={label} placeholder={label} value={search} onChange={setSearch} />
      </div>
      {search && results && (
        <ul aria-label="Found products" className="flex flex-col gap-2">
          {results.length === 0 && <li>No other product matches.</li>}
          {results.map((product) => (
            <li key={product.id} className="flex items-center gap-3">
              <ProductThumbnail name={product.name} imageUrl={product.images[0]?.url ?? null} />
              <p className="min-w-0 flex-1">
                {product.name} <span className="text-sm text-base-content/75">{product.unit}</span>
              </p>
              <button
                type="button"
                aria-label={`Add ${product.name}`}
                className="btn btn-sm"
                onClick={() => onAdd(toChosen(product))}
              >
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface ChosenProductsFieldProps {
  /** Names the list, for example "Featured products". */
  label: string;
  searchLabel: string;
  max: number;
  /** Offers only products of this category. */
  categoryId?: string;
  /** Offers only products of these categories, such as a category with everything inside it. */
  categoryIds?: string[];
  /** Says what visitors see when nothing is chosen. */
  emptyText: string;
  products: ChosenProduct[];
  onChange: (products: ChosenProduct[]) => void;
}

export function ChosenProductsField({
  label,
  searchLabel,
  max,
  categoryId,
  categoryIds,
  emptyText,
  products,
  onChange,
}: ChosenProductsFieldProps) {
  return (
    <div className="flex flex-col gap-5">
      {products.length > 0 ? (
        <ol aria-label={label} className="flex flex-col">
          {products.map((product, index) => (
            <li
              key={product.id}
              className="flex items-center gap-3 border-b border-base-300 py-2 last:border-0"
            >
              <ProductThumbnail name={product.name} imageUrl={product.imageUrl} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-base-content/75">
                  {product.isVisible ? product.unit : 'Hidden now, because it is not in the shop'}
                </p>
              </div>
              <OrderButtons
                name={product.name}
                index={index}
                count={products.length}
                onMove={(from, to) => onChange(moveItem(products, from, to))}
              />
              <button
                type="button"
                aria-label={`Remove ${product.name}`}
                className="btn btn-circle btn-ghost"
                onClick={() => onChange(products.filter(({ id }) => id !== product.id))}
              >
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p>{emptyText}</p>
      )}
      {products.length < max ? (
        <ProductSearch
          label={searchLabel}
          categoryId={categoryId}
          categoryIds={categoryIds}
          chosenIds={products.map(({ id }) => id)}
          onAdd={(product) => onChange([...products, product])}
        />
      ) : (
        max > 1 && <p>These are {max} products, which is the limit.</p>
      )}
    </div>
  );
}
