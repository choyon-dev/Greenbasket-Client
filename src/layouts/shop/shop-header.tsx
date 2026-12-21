import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router';
import { CartCountWords, CartIcon } from '@/features/cart/cart-icon';
import { useCart, useCartOwner } from '@/features/cart/use-cart';
import { useCartPanel } from '@/features/cart/use-cart-panel';
import { SearchBox } from '@/features/catalogue/search-box';
import { formatTaka } from '@/lib/format';
import { AccountMenu } from './account-menu';
import type { Ground } from './ground';
import { useNavigation } from './navigation';
import { useHeaderView } from './use-header-view';
import { Wordmark } from './wordmark';

const LINK =
  'flex min-h-12 items-center rounded-field px-3 font-semibold transition-colors duration-500 hover:bg-current/10 aria-[current=page]:surface-aisle-chip aria-[current=page]:font-bold xl:px-4';

const BAR = 'pointer-events-auto mx-auto surface-aisle bar-motion';
/** Who types, has a menu open, or uses the keyboard in the header always sees it. */
const HIDDEN =
  'not-has-[:focus-visible]:not-has-[[aria-expanded=true]]:-translate-y-[calc(100%+1.5rem)]';

/** `onChange` runs when the number of items changes, but only where this button is in use. */
function CartButton({ onChange }: { onChange: () => void }) {
  const { data: cart } = useCart();
  const { open } = useCartPanel();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lastCountRef = useRef<number>(undefined);
  const count = cart?.itemCount;
  const subtotal = formatTaka(cart?.itemsSubtotal ?? 0);

  useEffect(() => {
    const isChange = lastCountRef.current !== undefined && lastCountRef.current !== count;
    lastCountRef.current = count;
    // A phone shows the cart in the bar at the bottom instead.
    if (isChange && buttonRef.current?.offsetWidth) onChange();
  }, [count, onChange]);

  return (
    <button
      ref={buttonRef}
      type="button"
      data-cart-target
      className={`hidden h-12 cursor-pointer items-center gap-4 rounded-field px-5 font-bold tabular-nums transition-colors duration-500 lg:flex ${
        count ? 'bg-[var(--aisle-ink)] text-[color:var(--aisle-ground)]' : 'surface-aisle-chip'
      }`}
      onClick={open}
    >
      {/* Read as "My cart, 2 items, ৳550", from the words that people see and hidden ones. */}
      <span className="sr-only">My cart,</span> <CartIcon count={count ?? 0} />{' '}
      <CartCountWords count={count ?? 0} /> <span>{subtotal}</span>
    </button>
  );
}

/**
 * Merged with the page at the top. It makes room while people scroll down, and floats over the page
 * as a slim bar when they scroll up. Rules: docs/07-design-system.md
 */
export function ShopHeader({ ground }: { ground: Ground | undefined }) {
  const headerRef = useRef<HTMLElement>(null);
  const { isSlim, isHidden, isOnGround, peek } = useHeaderView(headerRef, ground?.area);
  const { user, headerLinks } = useNavigation();
  const { kind } = useCartOwner();

  return (
    <>
      <header
        ref={headerRef}
        data-aisle={(isOnGround && ground?.colour) || 'none'}
        data-view={isHidden ? 'hidden' : isSlim ? 'slim' : 'full'}
        className="pointer-events-none sticky top-0 z-30 -mb-(--header-height) h-(--header-height)"
      >
        <div
          className={`${BAR} ${isHidden ? HIDDEN : ''} ${
            isSlim
              ? 'max-w-[min(100%-1rem,82rem)] translate-y-2 rounded-box shadow-xl'
              : 'max-w-full'
          }`}
        >
          <div
            className={`mx-auto flex max-w-[86rem] items-center gap-x-3 gap-y-1 lg:gap-6 ${
              isSlim ? 'p-2 sm:pl-5' : 'flex-wrap px-4 py-2 sm:flex-nowrap sm:px-6 lg:py-4'
            }`}
          >
            <Link
              to="/"
              className={`min-w-0 flex-1 truncate sm:max-w-[42%] sm:flex-none ${isSlim ? 'max-sm:hidden' : ''}`}
            >
              <Wordmark />
            </Link>
            <SearchBox
              className={isSlim ? 'flex-1' : 'max-sm:order-last max-sm:basis-full sm:flex-1'}
            />
            <nav aria-label="Main" className="ml-auto hidden lg:block">
              <ul className="flex gap-1">
                {headerLinks.map(({ to, label, end }) => (
                  <li key={to}>
                    <NavLink to={to} end={end} className={LINK}>
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            {kind !== 'staff' && <CartButton onChange={peek} />}
            <div className={user === null ? 'lg:hidden' : ''}>
              <AccountMenu />
            </div>
          </div>
        </div>
      </header>
      {/* The room of the header in the page. */}
      <div
        aria-hidden="true"
        className="h-(--header-height) shrink-0 surface-aisle transition-colors duration-500"
      />
    </>
  );
}
