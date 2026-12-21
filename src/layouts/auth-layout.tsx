import { Link, Outlet } from 'react-router';
import { LargeWord } from '@/features/home/large-word';
import { useStore } from '@/features/store/use-store';

/**
 * Sign in, register and passwords, in the look of the shop: the form on the left, the store in its
 * brand colour on the right of a computer. Everything in the panel comes from the store settings.
 */
export function AuthLayout() {
  const { data: store } = useStore();
  return (
    <div
      data-theme="greenbasket-shop"
      className="grid min-h-dvh bg-base-100 font-shop text-base-content lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <header>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-title text-3xl leading-none font-black"
          >
            {store?.storeName ?? 'Home'}
          </Link>
        </header>
        <main
          id="main"
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10"
        >
          <Outlet />
        </main>
      </div>
      {store && (
        <div
          aria-hidden="true"
          data-aisle={store.brandColour}
          className="hidden surface-aisle flex-col justify-end gap-6 p-12 lg:flex"
        >
          <div className="flex h-[clamp(6rem,12vw,12rem)] min-w-0 items-end">
            <LargeWord as="p">{store.storeName}</LargeWord>
          </div>
          {store.shortDescription && <p className="max-w-md text-xl">{store.shortDescription}</p>}
        </div>
      )}
    </div>
  );
}
