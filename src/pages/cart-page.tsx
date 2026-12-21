import { AnimatePresence } from 'motion/react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { CartLine } from '@/features/cart/cart-line';
import { CartSummary } from '@/features/cart/cart-summary';
import { useCart } from '@/features/cart/use-cart';
import { PageTitle } from '@/features/store/page-title';
import { formatCount } from '@/lib/format';

const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';

function CartSkeleton() {
  return (
    <div role="status" className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <span className="sr-only">Loading your cart</span>
      <div className="flex flex-col gap-4">
        <div className="h-24 skeleton" />
        <div className="h-24 skeleton" />
      </div>
      <div className="h-72 skeleton rounded-box" />
    </div>
  );
}

/** The whole cart, with what delivery costs, before checkout. */
export function CartPage() {
  const { data: cart, error, refetch } = useCart();

  return (
    <div className={`${WIDTH} pt-4 pb-16 lg:pt-8 lg:pb-24`}>
      <PageTitle title="Your cart" />
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h1 className="font-title text-[clamp(3rem,9vw,7rem)] leading-[0.9] font-black">
          Your cart
        </h1>
        {cart && cart.itemCount > 0 && (
          <p className="text-lg font-semibold">{formatCount(cart.itemCount, 'item')}</p>
        )}
      </div>

      {error && !cart ? (
        <div className="mt-8">
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        </div>
      ) : !cart ? (
        <CartSkeleton />
      ) : cart.items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add what you need from the shop, and it waits here."
          action={
            <Link to="/shop" className="btn btn-primary">
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <ul aria-label="Products in your cart" className="border-t-3 border-base-content">
            <AnimatePresence initial={false}>
              {cart.items.map((item) => (
                <CartLine key={item.productId} item={item} isLarge />
              ))}
            </AnimatePresence>
          </ul>
          <div className="lg:sticky lg:top-24">
            <CartSummary cart={cart} />
          </div>
        </div>
      )}
    </div>
  );
}
