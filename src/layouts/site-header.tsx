import { Link, NavLink } from 'react-router';
import { Logo } from '@/components/logo';

const links = [
  { to: '/', label: 'Home' },
  { to: '/login', label: 'Sign in' },
];

export function SiteHeader() {
  return (
    <header className="border-b border-base-300 bg-base-100">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3">
        <Link to="/" className="text-primary">
          <Logo />
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-1">
            {links.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className="btn btn-ghost aria-[current=page]:bg-base-200 aria-[current=page]:text-primary"
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
