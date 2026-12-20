import { Link, NavLink } from 'react-router';
import { CartIcon } from '@/features/cart/cart-icon';
import { useCart, useCartOwner } from '@/features/cart/use-cart';
import { useCartPanel } from '@/features/cart/use-cart-panel';
import { SearchBox } from '@/features/catalogue/search-box';
import { formatCount, formatTaka } from '@/lib/format';
import { AccountMenu } from './account-menu';
import { useNavigation } from './navigation';
import { Wordmark } from './wordmark';

const LINK =
  'flex min-h-11 items-center rounded-field px-3 font-semibold transition-colors hover:bg-current/10 xl:px-4 aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8';

function CartButton() {
  const { data: cart } = useCart();
  const { open } = useCartPanel();
  const count = cart?.itemCount ?? 0;
  const subtotal = formatTaka(cart?.itemsSubtotal ?? 0);

  return (
    <button
      type="button"
      data-cart-target
      aria-label={`My cart, ${formatCount(count, 'item')}, ${subtotal}`}
      className="hidden h-12 cursor-pointer items-center gap-4 rounded-field bg-[var(--aisle-ink,var(--color-primary))] px-5 font-bold text-[color:var(--aisle-ground,var(--color-primary-content))] tabular-nums transition-colors duration-500 lg:flex"
      onClick={open}
    >
      <CartIcon count={count} />
      <span>{subtotal}</span>
    </button>
  );
}

/** Stays at the top on a computer. A phone has its most important links at the bottom instead. */
export function ShopHeader() {
  const { user, headerLinks } = useNavigation();
  const { kind } = useCartOwner();

  return (
    <header className="relative z-30 surface-aisle transition-colors duration-500 lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-[86rem] flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:flex-nowrap sm:px-6 lg:gap-6 lg:py-4">
        <Link to="/" className="min-w-0 flex-1 truncate sm:max-w-[42%] sm:flex-none">
          <Wordmark />
        </Link>
        <SearchBox />
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex">
            {headerLinks.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={LINK}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {kind !== 'staff' && <CartButton />}
        <div className={user === null ? 'lg:hidden' : ''}>
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
