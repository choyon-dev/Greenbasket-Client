import type { RouteObject } from 'react-router';
import { PageLoader } from '@/components/page-loader';
import { RequireRole } from '@/features/session/require-role';
import { AuthLayout } from '@/layouts/auth-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { ErrorPage } from '@/pages/error-page';
import { HomePage } from '@/pages/home-page';
import { LoginPage } from '@/pages/login-page';
import { NotFoundPage } from '@/pages/not-found-page';

/** Loaded on demand, so that visitors of the shop do not download the dashboard. */
const adminRoutes: RouteObject = {
  path: 'admin',
  element: <RequireRole role="admin" />,
  children: [
    {
      lazy: async () => ({ Component: (await import('@/layouts/admin-layout')).AdminLayout }),
      children: [
        {
          index: true,
          lazy: async () => ({
            Component: (await import('@/pages/admin/overview-page')).OverviewPage,
          }),
        },
        {
          path: 'orders',
          lazy: async () => ({ Component: (await import('@/pages/admin/orders-page')).OrdersPage }),
        },
        {
          path: '*',
          lazy: async () => ({
            Component: (await import('@/pages/admin/upcoming-page')).UpcomingPage,
          }),
        },
      ],
    },
  ],
};

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    HydrateFallback: PageLoader,
    children: [
      adminRoutes,
      { element: <AuthLayout />, children: [{ path: 'login', element: <LoginPage /> }] },
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
