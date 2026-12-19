import { Menu } from 'lucide-react';
import { useRef } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { Logo } from '@/features/store/logo';
import { AdminNavigation } from './admin-navigation';

export function AdminLayout() {
  const menuRef = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menuRef.current?.close();

  return (
    <div className="min-h-dvh bg-base-200 text-base-content lg:grid lg:grid-cols-[15rem_1fr]">
      <a href="#main" className="btn btn-primary absolute top-2 left-2 z-50 not-focus:sr-only">
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh overflow-y-auto lg:block">
        <AdminNavigation />
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between bg-neutral px-4 py-2 text-neutral-content lg:hidden">
        <Logo />
        <button
          type="button"
          aria-label="Open menu"
          className="btn btn-circle border-0 bg-transparent text-neutral-content hover:bg-white/10 focus-visible:outline-leaf"
          onClick={() => menuRef.current?.showModal()}
        >
          <Menu aria-hidden="true" className="size-6" />
        </button>
      </header>
      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        className="m-0 h-dvh max-h-none w-72 backdrop:bg-neutral/60"
      >
        <AdminNavigation onNavigate={closeMenu} />
      </dialog>

      <main id="main" tabIndex={-1} className="min-w-0 outline-none">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </div>
      </main>
      <ScrollRestoration />
    </div>
  );
}
