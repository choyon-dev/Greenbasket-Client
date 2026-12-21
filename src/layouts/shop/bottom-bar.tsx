import { House, LayoutDashboard, MessageCircleQuestion, Store, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { useCanAsk } from '@/features/assistant/assistant-button';
import { useAssistant } from '@/features/assistant/assistant-context';
import { CartCountWords, CartIcon } from '@/features/cart/cart-icon';
import { useCart, useCartOwner } from '@/features/cart/use-cart';
import { useCartPanel } from '@/features/cart/use-cart-panel';
import { LANDING_PATHS } from '@/features/session/landing-path';
import { formatTaka } from '@/lib/format';

const ITEM =
  'flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 border-t-3 border-transparent text-xs font-semibold text-base-content/75 aria-[current=page]:border-base-content aria-[current=page]:text-base-content';
const ICON = 'size-6';

function BarLink({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <li>
      <NavLink to={to} end={to === '/'} className={ITEM}>
        {icon}
        {label}
      </NavLink>
    </li>
  );
}

function CartItem() {
  const { data: cart } = useCart();
  const { open } = useCartPanel();
  const count = cart?.itemCount ?? 0;
  // The total replaces the word as soon as there is one.
  const label = cart && count > 0 ? formatTaka(cart.itemsSubtotal) : 'Cart';

  return (
    <li>
      <button type="button" data-cart-target className={ITEM} onClick={open}>
        {/* Read as "Cart, 2 items, ৳550", or "Cart, 0 items" without a total. */}
        {count > 0 && <span className="sr-only">Cart,</span>} <CartIcon count={count} />{' '}
        {count > 0 && <CartCountWords count={count} />}{' '}
        <span className="tabular-nums">{label}</span>
        {count === 0 && <span className="sr-only">, 0 items</span>}
      </button>
    </li>
  );
}

/** Opens the chat. Here on a phone and tablet, where a floating button would cover products. */
function AskItem() {
  const { open } = useAssistant();
  return (
    <li>
      <button type="button" className={ITEM} onClick={() => open()}>
        <MessageCircleQuestion aria-hidden="true" className={ICON} />
        Ask
        <span className="sr-only">the shopping assistant</span>
      </button>
    </li>
  );
}

/** The main links of a phone, within reach of the thumb. */
export function BottomBar() {
  const { kind } = useCartOwner();
  const isStaff = kind === 'staff';
  const canAsk = useCanAsk();

  return (
    <nav
      aria-label="Shortcuts"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-base-300 bg-base-100 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg auto-cols-fr grid-flow-col">
        <BarLink to="/" label="Home" icon={<House aria-hidden="true" className={ICON} />} />
        <BarLink to="/shop" label="Shop" icon={<Store aria-hidden="true" className={ICON} />} />
        {canAsk && <AskItem />}
        {!isStaff && <CartItem />}
        {isStaff ? (
          <BarLink
            to={LANDING_PATHS.admin}
            label="Dashboard"
            icon={<LayoutDashboard aria-hidden="true" className={ICON} />}
          />
        ) : (
          <BarLink
            to={LANDING_PATHS.customer}
            label="Account"
            icon={<UserRound aria-hidden="true" className={ICON} />}
          />
        )}
      </ul>
    </nav>
  );
}
