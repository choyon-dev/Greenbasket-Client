import { Link } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { getProductPath, useCategories, type Product } from '@/features/catalogue/catalogue-api';
import {
  DetailsHint,
  DiscountLabel,
  Price,
  Rating,
  StockNote,
} from '@/features/catalogue/product-facts';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { SectionHeading, WIDTH } from './section-heading';

function FeaturedProduct({ product }: { product: Product }) {
  const { data: categories } = useCategories();
  const category = categories?.find(({ id }) => id === product.categoryId);

  return (
    <li
      data-product
      className="group relative grid grid-cols-[5.5rem_1fr] items-center gap-x-4 rounded-box bg-base-200 p-4"
    >
      <ProductPicture
        imageUrl={product.images[0]?.url ?? null}
        cutoutUrl={product.cutoutUrl}
        className="size-22"
      />
      <div className="flex h-full min-w-0 flex-col">
        <h3 className="leading-snug font-semibold break-words">
          <Link
            to={getProductPath(product.slug)}
            className="after:absolute after:inset-0 hover:underline"
          >
            <span className="sr-only">View details of </span>
            {product.name}
          </Link>
        </h3>
        <div className="flex items-baseline gap-2 text-sm text-base-content/75">
          <p className="min-w-0">{[product.unit, category?.name].filter(Boolean).join(', ')}</p>
          <DetailsHint />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <StockNote product={product} />
          <Rating product={product} />
          <DiscountLabel product={product} />
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <Price product={product} className="text-3xl" />
          {/* Above the link that covers the tile. */}
          <div className="relative z-10">
            <QuantityControl product={toCartProduct(product)} />
          </div>
        </div>
      </div>
    </li>
  );
}

/** The products that the store chose, or its newest ones. */
export function FeaturedSection({ heading, items }: { heading: string; items: Product[] }) {
  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-8 min-[1400px]:grid-cols-4">
        {items.map((product) => (
          <FeaturedProduct key={product.id} product={product} />
        ))}
      </ul>
      <Link to="/shop" className="btn mt-6 btn-primary">
        See everything
      </Link>
    </section>
  );
}
