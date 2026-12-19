import { LogOut, UserRound } from 'lucide-react';
import { NavLink } from 'react-router';
import { Logo } from '@/features/store/logo';
import { useCan } from '@/features/session/permissions';
import { useSignOut } from '@/features/session/use-sign-out';
import { ADMIN_PAGES } from './admin-pages';

interface AdminNavigationProps {
  /** Lets the mobile menu close after a choice. */
  onNavigate?: () => void;
}

export function AdminNavigation({ onNavigate }: AdminNavigationProps) {
  const signOut = useSignOut();
  const can = useCan();
  const links = [
    ...ADMIN_PAGES.filter(({ permission }) => can(permission)),
    { to: '/admin/profile', label: 'Profile', Icon: UserRound },
  ];

  return (
    <div className="flex h-full flex-col gap-8 bg-neutral p-4 text-neutral-content">
      <div className="px-3 pt-2">
        <Logo />
      </div>
      <nav aria-label="Dashboard" className="flex-1">
        <ul className="flex flex-col gap-1">
          {links.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/admin'}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-full px-4 py-2.5 font-medium transition-colors hover:bg-white/10 focus-visible:outline-leaf aria-[current=page]:bg-neutral-content aria-[current=page]:text-neutral"
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
        className="flex items-center gap-3 rounded-full px-4 py-2.5 font-medium transition-colors hover:bg-white/10 focus-visible:outline-leaf"
      >
        <LogOut aria-hidden="true" className="size-5" />
        {signOut.isPending ? 'Signing out…' : 'Sign out'}
      </button>
    </div>
  );
}
