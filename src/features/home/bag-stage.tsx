import { Link } from 'react-router';
import type { CSSProperties } from 'react';
import { getQuantity, toCartProduct } from '@/features/cart/cart';
import { flyToCart } from '@/features/cart/fly-to-cart';
import { useCart, useCartOwner, useCartActions } from '@/features/cart/use-cart';
import { getProductPath, type Product } from '@/features/catalogue/catalogue-api';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { formatTaka } from '@/lib/format';
import { PaperBag } from './paper-bag';
import { GROCERY_PLACES } from './places';

const ARRIVE_STEP_MS = 50;

function Grocery({ product, index }: { product: Product; index: number }) {
  const { kind } = useCartOwner();
  const { data: cart } = useCart();
  const { changeBy } = useCartActions();
  const place = GROCERY_PLACES[index];
  if (!place) return null;

  const { name, slug, sellingPrice } = product;
  const quantity = getQuantity(cart, product.id);
  const position = {
    '--phone-x': `${place.phone?.x ?? 0}%`,
    '--phone-y': `${place.phone?.y ?? 0}%`,
    '--wide-x': `${place.wide.x}%`,
    '--wide-y': `${place.wide.y}%`,
  } as CSSProperties;

  const content = (
    <>
      <span
        className="block w-full animate-arrive"
        style={{ animationDelay: `${index * ARRIVE_STEP_MS}ms` }}
      >
        <span
          className="block aspect-square w-full drop-shadow-[0_0.9rem_0.8rem_rgb(0_40_20/0.35)] transition-[rotate,scale] duration-300 group-hover:scale-110 group-hover:rotate-0"
          style={{ rotate: `${place.turn}deg` }}
        >
          <ProductPicture
            imageUrl={product.images[0]?.url ?? null}
            cutoutUrl={product.cutoutUrl}
            className="size-full"
            isUrgent
          />
        </span>
      </span>
      <span
        className={`relative -mt-3 w-max max-w-[7.5rem] rounded-2xl px-2.5 py-0.5 text-center text-xs leading-tight font-semibold text-base-content transition-colors group-hover:bg-secondary lg:max-w-none lg:rounded-full lg:px-3 lg:py-1 xl:text-sm lg:whitespace-nowrap ${quantity > 0 ? 'bg-secondary' : 'bg-base-100'}`}
      >
        {kind !== 'staff' && <span className="sr-only">Add </span>}
        <span className="line-clamp-1 lg:inline">{name}</span>{' '}
        <span className="tabular-nums">
          {formatTaka(sellingPrice)}
          {quantity > 0 && ` ×${quantity}`}
        </span>
      </span>
    </>
  );
  const className = `group absolute top-(--phone-y) left-(--phone-x) w-[24%] -translate-1/2 cursor-pointer flex-col items-center lg:top-(--wide-y) lg:left-(--wide-x) lg:flex lg:w-[18%] ${place.phone ? 'flex' : 'hidden'}`;

  return (
    <li data-product className="contents">
      {kind === 'staff' ? (
        <Link to={getProductPath(slug)} style={position} className={className}>
          {content}
        </Link>
      ) : (
        <button
          type="button"
          disabled={kind === 'loading'}
          style={position}
          className={className}
          onClick={(event) => {
            if (quantity < product.stock) flyToCart(event.currentTarget);
            changeBy(toCartProduct(product), 1);
          }}
        >
          {content}
        </button>
      )}
    </li>
  );
}

/** Groceries around the bag. A tap drops one in. */
export function BagStage({ products }: { products: Product[] }) {
  return (
    <div className="relative aspect-[100/95] w-full max-w-md self-center justify-self-center lg:aspect-[78/64] lg:max-w-none">
      <PaperBag />
      <ul aria-label="Groceries to add">
        {products.slice(0, GROCERY_PLACES.length).map((product, index) => (
          <Grocery key={product.id} product={product} index={index} />
        ))}
      </ul>
    </div>
  );
}
