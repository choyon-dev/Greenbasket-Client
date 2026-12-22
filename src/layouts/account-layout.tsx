import { NavLink, Outlet } from 'react-router';

const links = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/orders', label: 'My orders' },
  { to: '/account/saved', label: 'Saved' },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/profile', label: 'Profile' },
];

/** Inside the public layout, because customers move between the shop and their account. */
export function AccountLayout() {
  return (
    // Headings of the account wear the title font of the shop, also on the profile page that staff share.
    <div className="grow bg-base-200 [&_h1]:font-title [&_h1]:text-[clamp(2.75rem,7vw,4.5rem)] [&_h1]:leading-[0.9] [&_h1]:font-black">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 lg:py-10">
        <nav aria-label="Account">
          <ul className="flex w-fit max-w-full overflow-x-auto rounded-full bg-base-100 p-1">
            {links.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className="flex min-h-11 items-center rounded-full px-4 font-semibold whitespace-nowrap transition-colors aria-[current=page]:bg-base-content aria-[current=page]:text-base-100 sm:px-5"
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
