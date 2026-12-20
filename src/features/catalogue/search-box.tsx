import { Search } from 'lucide-react';
import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { formatCount, formatTaka } from '@/lib/format';
import { toQueryString } from '@/lib/api-client';
import { useDebouncedCallback } from '@/lib/use-debounced-callback';
import { getProductPath, useProducts } from './catalogue-api';
import { ProductPicture } from './product-picture';

const SEARCH_DELAY_MS = 250;
const MIN_LETTERS = 2;
const SUGGESTION_COUNT = 5;

const getSearchPath = (search: string) => `/shop${toQueryString({ search })}`;

/** Suggests products while typing. They can go into the cart right here. */
export function SearchBox({ className }: { className: string }) {
  const navigate = useNavigate();
  const resultsId = useId();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchLater = useDebouncedCallback(setSearch, SEARCH_DELAY_MS);

  const isLongEnough = search.length >= MIN_LETTERS;
  const { data, error, isPlaceholderData } = useProducts(
    { search, limit: SUGGESTION_COUNT },
    { enabled: isLongEnough },
  );
  const showsResults = isOpen && isLongEnough && (data !== undefined || error !== null);
  const total = data?.meta.totalItems ?? 0;

  return (
    <form
      role="search"
      className={`relative min-w-0 lg:max-w-md ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        setIsOpen(false);
        void navigate(getSearchPath(text.trim()));
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setIsOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <label className="flex h-11 items-center gap-2.5 rounded-field surface-aisle-chip px-4 transition-colors duration-500 outline-[color:var(--aisle-ink)] has-[input:focus]:outline-3 lg:h-12">
        <Search aria-hidden="true" className="size-5 shrink-0" />
        <span className="sr-only">Search products</span>
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search products"
          aria-controls={resultsId}
          className="h-full min-w-0 flex-1 clear-button-ink outline-none placeholder:text-current/85"
          value={text}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setText(event.target.value);
            setIsOpen(true);
            searchLater(event.target.value.trim());
          }}
        />
      </label>
      <p role="status" className="sr-only">
        {showsResults && !isPlaceholderData && `${formatCount(total, 'product')} found`}
      </p>
      <div
        id={resultsId}
        hidden={!showsResults}
        // Keeps the focus inside, so that a tap between two results does not close the list.
        tabIndex={-1}
        className="absolute inset-x-0 top-full z-40 mt-3 max-h-[calc(100dvh-13rem)] overflow-y-auto overscroll-contain rounded-box lg:right-auto lg:max-h-[calc(100dvh-7rem)] lg:w-full lg:min-w-96 bg-base-100 p-2 text-base-content shadow-xl outline-none [&_:focus-visible]:outline-primary"
      >
        {error && <p className="p-3">{error.message}</p>}
        {data?.items.length === 0 && (
          <p className="p-3">Nothing found. Try another word, or fewer letters.</p>
        )}
        <ul>
          {data?.items.map((product) => (
            <li
              key={product.id}
              data-product
              className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 rounded-field p-2 hover:bg-base-200"
            >
              <ProductPicture
                imageUrl={product.images[0]?.url ?? null}
                cutoutUrl={product.cutoutUrl}
                className="size-12"
              />
              <Link
                to={getProductPath(product.slug)}
                className="min-w-0"
                onClick={() => setIsOpen(false)}
              >
                <span className="block truncate font-semibold">{product.name}</span>
                <span className="block text-sm text-base-content/75">
                  {product.unit}, {formatTaka(product.sellingPrice)}
                </span>
              </Link>
              <QuantityControl product={toCartProduct(product)} />
            </li>
          ))}
        </ul>
        {total > SUGGESTION_COUNT && (
          <Link
            to={getSearchPath(search)}
            className="flex min-h-11 items-center rounded-field px-3 font-semibold underline underline-offset-4 hover:bg-base-200"
            onClick={() => setIsOpen(false)}
          >
            Show all {total} products
          </Link>
        )}
      </div>
    </form>
  );
}
