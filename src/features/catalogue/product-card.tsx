import { Link } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { WishlistButton } from '@/features/wishlist/wishlist-button';
import { getProductPath, useCategories, type Product } from './catalogue-api';
import { DetailsHint, DiscountLabel, OfferEnd, Price, Rating, StockNote } from './product-facts';
import { ProductPicture } from './product-picture';

const SURFACES = {
  /** On the colour of an aisle, where the category is clear. */
  white: 'bg-base-100',
  /** On a white page. */
  tint: 'bg-base-200',
};

interface ProductCardProps {
  product: Product;
  surface?: keyof typeof SURFACES;
  headingLevel?: 'h2' | 'h3';
  /** Leave it out where the category is clear already, as in an aisle. */
  showsCategory?: boolean;
  /** A smaller picture on a phone, for two cards side by side. */
  isCompact?: boolean;
  className?: string;
}

/**
 * One product in a list. The picture stands out of the top of the card, so the list needs free
 * space above it. The whole card opens the product, except the control for the quantity.
 */
export function ProductCard({
  product,
  surface = 'tint',
  headingLevel: Heading = 'h3',
  showsCategory = surface === 'tint',
  isCompact = false,
  className = '',
}: ProductCardProps) {
  const { data: categories } = useCategories();
  const category = categories?.find(({ id }) => id === product.categoryId);
  const { name, unit, slug, stock } = product;

  return (
    <li
      data-product
      className={`group relative flex flex-col rounded-box px-4 pb-4 text-base-content [&_:focus-visible]:outline-base-content ${SURFACES[surface]} ${className}`}
    >
      <ProductPicture
        imageUrl={product.images[0]?.url ?? null}
        cutoutUrl={product.cutoutUrl}
        className={`mb-3 self-center ${isCompact ? '-mt-10 size-28 sm:-mt-14 sm:size-36' : '-mt-14 size-36'} drop-shadow-[0_0.75rem_0.6rem_rgb(0_0_0/0.22)] transition-transform duration-200 group-hover:-translate-y-2 ${stock === 0 ? 'opacity-50' : ''}`}
      />
      <div className="absolute top-2 left-2">
        <DiscountLabel product={product} />
      </div>
      {/* Above the link that covers the card. */}
      <div className="absolute top-2 right-2 z-10">
        <WishlistButton productId={product.id} productName={name} />
      </div>
      <Heading className="leading-snug font-semibold break-words">
        <Link to={getProductPath(slug)} className="after:absolute after:inset-0 hover:underline">
          <span className="sr-only">View details of </span>
          {name}
        </Link>
      </Heading>
      <div className="flex items-baseline gap-2 text-sm text-base-content/75">
        <p className="min-w-0">
          {unit}
          {category && showsCategory && <span className="block">{category.name}</span>}
        </p>
        <DetailsHint />
      </div>
      <div className="mt-auto pt-2">
        <Price product={product} className="text-3xl" />
        <OfferEnd product={product} />
        <div className="mt-1 flex flex-wrap items-center gap-x-3">
          <StockNote product={product} />
          <Rating product={product} />
        </div>
        {/* Above the link that covers the card. */}
        <div className="relative z-10 mt-3">
          <QuantityControl product={toCartProduct(product)} isWide />
        </div>
      </div>
    </li>
  );
}
