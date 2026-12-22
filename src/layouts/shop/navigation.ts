import { LANDING_PATHS } from '@/features/session/landing-path';
import { useCurrentUser } from '@/features/session/use-current-user';
import { useStore } from '@/features/store/use-store';

export interface ShopLink {
  to: string;
  label: string;
  /** Current only on exactly this page, and not below it. */
  end?: boolean;
}

/** The links for this visitor, in the same words on every screen size. */
export function useNavigation() {
  const { data: user } = useCurrentUser();
  const { data: store } = useStore();

  const shopLinks: ShopLink[] = [
    { to: '/', label: 'Home', end: true },
    { to: '/shop', label: 'Shop' },
    ...(store?.hasBlog ? [{ to: '/blog', label: 'Blog' }] : []),
  ];

  let accountLinks: ShopLink[] = [];
  if (user?.role === 'admin') {
    accountLinks = [
      { to: LANDING_PATHS.admin, label: 'Dashboard' },
      { to: '/admin/profile', label: 'Profile' },
    ];
  } else if (user) {
    accountLinks = [
      { to: LANDING_PATHS.customer, label: 'My account', end: true },
      { to: '/account/orders', label: 'My orders' },
      { to: '/account/saved', label: 'Saved' },
      { to: '/account/addresses', label: 'Addresses' },
      { to: '/account/profile', label: 'Profile' },
    ];
  } else if (user === null) {
    accountLinks = [
      { to: '/login', label: 'Sign in' },
      { to: '/register', label: 'Register' },
    ];
  }

  // Customers open "My account" from the menu, so their orders get the place in the header.
  const directLabels = user ? ['Dashboard', 'My orders'] : ['Sign in', 'Register'];
  const directLinks = accountLinks.filter(({ label }) => directLabels.includes(label));

  return { user, shopLinks, accountLinks, headerLinks: [...shopLinks, ...directLinks] };
}
