import { Link, NavLink } from 'react-router';
import { LANDING_PATHS } from '@/features/session/landing-path';
import { useCurrentUser, type CurrentUser } from '@/features/session/use-current-user';
import { useSignOut } from '@/features/session/use-sign-out';
import { Logo } from '@/features/store/logo';

function getLinks(user: CurrentUser | null | undefined) {
  const home = { to: '/', label: 'Home', end: true };
  if (user === undefined) return [home];
  if (user === null) return [home, { to: '/login', label: 'Sign in', end: true }];
  const label = user.role === 'admin' ? 'Dashboard' : 'My account';
  return [home, { to: LANDING_PATHS[user.role], label, end: false }];
}

export function SiteHeader() {
  const { data: user } = useCurrentUser();
  const signOut = useSignOut();

  return (
    <header className="border-b border-base-300 bg-base-100">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="text-primary">
          <Logo />
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-1">
            {getLinks(user).map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className="btn btn-ghost aria-[current=page]:bg-base-200 aria-[current=page]:text-primary"
                >
                  {label}
                </NavLink>
              </li>
            ))}
            {user && (
              <li>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={signOut.isPending}
                  onClick={() => signOut.mutate()}
                >
                  {signOut.isPending ? 'Signing out…' : 'Sign out'}
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
