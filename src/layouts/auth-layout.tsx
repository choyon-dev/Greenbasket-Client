import {
  Apple,
  Banana,
  Carrot,
  Cherry,
  Citrus,
  Coffee,
  Cookie,
  Croissant,
  Egg,
  Fish,
  Grape,
  Milk,
  Wheat,
} from 'lucide-react';
import { Link, Outlet } from 'react-router';
import { Logo } from '@/features/store/logo';

const SHELVES = [
  [Carrot, Apple, Grape, Citrus],
  [Milk, Egg, Croissant, Coffee],
  [Fish, Wheat, Banana, Cherry, Cookie],
];

/** A stocked shelf. Decoration only, so it is hidden from screen readers and small screens. */
function Shelves() {
  return (
    <div aria-hidden="true" className="flex w-full max-w-lg flex-col gap-12">
      {SHELVES.map((goods, index) => (
        <div key={index} className="flex items-end justify-around border-b-2 border-leaf/50 pb-3">
          {goods.map((Icon, position) => (
            <Icon
              key={position}
              strokeWidth={1.25}
              className={position % 2 === 0 ? 'size-20 text-leaf' : 'size-16 text-neutral-content'}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-base-100 text-base-content lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <header>
          <Link to="/" className="text-primary">
            <Logo />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <Outlet />
        </main>
      </div>
      <div className="panel-leaves hidden place-items-center p-12 lg:grid">
        <Shelves />
      </div>
    </div>
  );
}
