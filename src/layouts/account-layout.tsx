import { NavLink, Outlet } from 'react-router';

const links = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/orders', label: 'My orders' },
  { to: '/account/profile', label: 'Profile' },
];

/** Inside the public layout, because customers move between the shop and their account. */
export function AccountLayout() {
  return (
    <div className="grow bg-base-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
        <nav aria-label="Account">
          <ul className="flex w-fit rounded-full bg-base-100 p-1">
            {links.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className="block rounded-full px-4 py-2 font-medium whitespace-nowrap transition-colors aria-[current=page]:bg-neutral aria-[current=page]:text-neutral-content sm:px-5"
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Outlet />
      </div>
    </div>
  );
}
