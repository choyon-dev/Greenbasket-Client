import { Star } from 'lucide-react';
import { Link } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { formatDate, formatTaka } from '@/lib/format';
import { getProductPath, useCategories, type Product } from './catalogue-api';
import { ProductPicture } from './product-picture';

function StockNote({ product }: { product: Product }) {
  if (product.stockStatus === 'out_of_stock') {
    return <p className="text-sm font-semibold text-error">Sold out</p>;
  }
  if (product.stockStatus === 'low_stock') {
    return <p className="text-sm font-semibold text-error">Only {product.stock} left</p>;
  }
  return <p className="text-sm text-base-content/75">In stock</p>;
}

function Price({ product }: { product: Product }) {
  const { regularPrice, sellingPrice } = product;
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span className="text-xl font-bold tracking-tight">{formatTaka(sellingPrice)}</span>
      {sellingPrice < regularPrice && (
        <>
          <span className="sr-only">instead of</span>
          <s className="text-sm text-base-content/75">{formatTaka(regularPrice)}</s>
        </>
      )}
    </p>
  );
}

function Rating({ average, count }: { average: number; count: number }) {
  return (
    <p className="flex items-center gap-1 text-sm">
      <Star aria-hidden="true" className="size-4 fill-secondary" strokeWidth={1.25} />
      <span className="sr-only">Rating</span>
      {average}
      <span className="text-base-content/75">({count})</span>
    </p>
  );
}

interface ProductCardProps {
  product: Product;
  headingLevel?: 'h2' | 'h3';
}

/** One product in a list. The whole card opens it, except the control for the quantity. */
export function ProductCard({ product, headingLevel: Heading = 'h3' }: ProductCardProps) {
  const { data: categories } = useCategories();
  const category = categories?.find(({ id }) => id === product.categoryId);
  const { name, discountPercent, offerUntil, ratingAverage } = product;

  return (
    <li data-product className="group relative flex flex-col">
      <div className="relative mb-3 grid aspect-square place-items-center overflow-hidden rounded-box bg-base-200">
        <ProductPicture
          imageUrl={product.images[0]?.url ?? null}
          cutoutUrl={product.cutoutUrl}
          className={`size-[74%] transition-transform duration-200 group-hover:scale-105 ${product.stock === 0 ? 'opacity-50' : ''}`}
        />
        {discountPercent > 0 && (
          <p className="absolute top-2.5 left-2.5 rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-accent-content">
            {discountPercent}% off
          </p>
        )}
        {/* Above the link that covers the card. */}
        <div className="absolute right-2 bottom-2 z-10">
          <QuantityControl product={toCartProduct(product)} />
        </div>
      </div>
      {category && <p className="text-sm text-base-content/75">{category.name}</p>}
      <Heading className="leading-snug font-semibold break-words">{name}</Heading>
      <p className="text-sm text-base-content/75">{product.unit}</p>
      <Price product={product} />
      {offerUntil && <p className="text-sm">Offer until {formatDate(offerUntil)}</p>}
      <div className="mt-0.5 flex flex-wrap items-center gap-x-3">
        <StockNote product={product} />
        {ratingAverage !== null && <Rating average={ratingAverage} count={product.ratingCount} />}
      </div>
      <Link
        to={getProductPath(product.slug)}
        className="mt-1 self-start text-sm font-semibold text-primary underline-offset-4 group-hover:underline after:absolute after:inset-0"
      >
        View details<span className="sr-only"> of {name}</span>
      </Link>
    </li>
  );
}

export const PRODUCT_GRID =
  'grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5';

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <div role="status" aria-label="Loading products" className={PRODUCT_GRID}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="aspect-square skeleton rounded-box" />
          <div className="mt-3 h-5 w-3/4 skeleton" />
          <div className="mt-2 h-6 w-1/3 skeleton" />
        </div>
      ))}
    </div>
  );
}
