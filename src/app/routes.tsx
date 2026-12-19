import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { PageLoader } from '@/components/page-loader';
import { RequireRole } from '@/features/session/require-role';
import { SignedOutOnly } from '@/features/session/signed-out-only';
import { AuthLayout } from '@/layouts/auth-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { ErrorPage } from '@/pages/error-page';
import { ForgotPasswordPage } from '@/pages/forgot-password-page';
import { HomePage } from '@/pages/home-page';
import { LoginPage } from '@/pages/login-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { RegisterPage } from '@/pages/register-page';
import { ResetPasswordPage } from '@/pages/reset-password-page';

type PageModule = Record<string, ComponentType>;

/** Loaded on demand, so that visitors of the shop do not download the dashboards. */
function lazyPage<Module extends PageModule>(
  load: () => Promise<Module>,
  name: keyof Module & string,
): Pick<RouteObject, 'lazy'> {
  return { lazy: async () => ({ Component: (await load())[name] }) };
}

const adminRoutes: RouteObject = {
  path: 'admin',
  element: <RequireRole role="admin" />,
  children: [
    {
      ...lazyPage(() => import('@/layouts/admin-layout'), 'AdminLayout'),
      children: [
        { index: true, ...lazyPage(() => import('@/pages/admin/overview-page'), 'OverviewPage') },
        { path: 'orders', ...lazyPage(() => import('@/pages/admin/orders-page'), 'OrdersPage') },
        {
          path: 'products',
          ...lazyPage(() => import('@/pages/admin/products-page'), 'ProductsPage'),
        },
        {
          path: 'products/new',
          ...lazyPage(() => import('@/pages/admin/product-page'), 'NewProductPage'),
        },
        {
          path: 'products/:productId',
          ...lazyPage(() => import('@/pages/admin/product-page'), 'ProductPage'),
        },
        {
          path: 'categories',
          ...lazyPage(() => import('@/pages/admin/categories-page'), 'CategoriesPage'),
        },
        {
          path: 'payments',
          ...lazyPage(() => import('@/pages/admin/payments-page'), 'PaymentsPage'),
        },
        {
          path: 'customers',
          ...lazyPage(() => import('@/pages/admin/customers-page'), 'CustomersPage'),
        },
        {
          path: 'settings',
          ...lazyPage(() => import('@/pages/admin/settings-page'), 'SettingsPage'),
        },
        {
          path: 'integrations',
          ...lazyPage(() => import('@/pages/admin/integrations-page'), 'IntegrationsPage'),
        },
        { path: 'profile', ...lazyPage(() => import('@/pages/profile-page'), 'ProfilePage') },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
};

const accountRoutes: RouteObject = {
  path: 'account',
  element: <RequireRole role="customer" />,
  children: [
    {
      ...lazyPage(() => import('@/layouts/account-layout'), 'AccountLayout'),
      children: [
        {
          index: true,
          ...lazyPage(() => import('@/pages/account/account-overview-page'), 'AccountOverviewPage'),
        },
        {
          path: 'orders',
          ...lazyPage(() => import('@/pages/account/my-orders-page'), 'MyOrdersPage'),
        },
        {
          path: 'orders/:orderId',
          ...lazyPage(() => import('@/pages/account/my-order-page'), 'MyOrderPage'),
        },
        { path: 'profile', ...lazyPage(() => import('@/pages/profile-page'), 'ProfilePage') },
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
      {
        element: <AuthLayout />,
        children: [
          {
            element: <SignedOutOnly />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
            ],
          },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
          { path: 'reset-password', element: <ResetPasswordPage /> },
        ],
      },
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <HomePage /> },
          accountRoutes,
          {
            element: <RequireRole role="customer" />,
            children: [
              {
                path: 'payment/result/:orderId',
                ...lazyPage(() => import('@/pages/payment-result-page'), 'PaymentResultPage'),
              },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
