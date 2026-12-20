import { UserRound } from 'lucide-react';
import { NavLink } from 'react-router';
import { MenuButton } from '@/components/menu-button';
import { useSignOut } from '@/features/session/use-sign-out';
import { useNavigation } from './navigation';

const ITEM =
  'flex min-h-11 w-full cursor-pointer items-center rounded-field px-4 text-left font-medium hover:bg-base-200';

/** Everything about the person: the account, or the way to get one. */
export function AccountMenu() {
  const { user, accountLinks } = useNavigation();
  const signOut = useSignOut();
  if (user === undefined) return null;

  return (
    <MenuButton
      label={user ? `Account of ${user.name}` : 'Sign in or register'}
      icon={<UserRound aria-hidden="true" className="size-6" />}
      buttonClassName="grid size-11 cursor-pointer place-items-center rounded-field surface-aisle-chip transition-colors duration-500 hover:bg-current/20 lg:size-12"
    >
      {(close) => (
        <ul>
          {user && (
            <li className="max-w-64 truncate px-4 py-2 text-sm text-base-content/75">
              {user.name}
            </li>
          )}
          {accountLinks.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={`${ITEM} aria-[current=page]:bg-base-200 aria-[current=page]:font-bold`}
                onClick={close}
              >
                {label}
              </NavLink>
            </li>
          ))}
          {user && (
            <li>
              <button
                type="button"
                className={ITEM}
                disabled={signOut.isPending}
                onClick={() => signOut.mutate()}
              >
                {signOut.isPending ? 'Signing out…' : 'Sign out'}
              </button>
            </li>
          )}
        </ul>
      )}
    </MenuButton>
  );
}
