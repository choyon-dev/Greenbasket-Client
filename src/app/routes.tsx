import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { PageLoader } from '@/components/page-loader';
import type { Permission } from '@/features/session/permissions';
import { RequirePermission } from '@/features/session/require-permission';
import { RequireRole } from '@/features/session/require-role';
import { SignedOutOnly } from '@/features/session/signed-out-only';
import { AuthLayout } from '@/layouts/auth-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { ErrorPage } from '@/pages/error-page';
import { HomePage } from '@/pages/home-page';
import { NotFoundPage } from '@/pages/not-found-page';

type PageModule = Record<string, ComponentType>;

/** Loaded on demand, so that visitors of the shop do not download the dashboards. */
function lazyPage<Module extends PageModule>(
  load: () => Promise<Module>,
  name: keyof Module & string,
): Pick<RouteObject, 'lazy'> {
  return { lazy: async () => ({ Component: (await load())[name] }) };
}

/** Groups pages that need the same permission. */
function withPermission(permission: Permission, children: RouteObject[]): RouteObject {
  return { element: <RequirePermission permission={permission} />, children };
}

const adminRoutes: RouteObject = {
  path: 'admin',
  element: <RequireRole role="admin" />,
  children: [
    // Outside the layout, because it is made for paper.
    withPermission('orders.view', [
      {
        path: 'orders/:orderId/receipt',
        ...lazyPage(() => import('@/pages/receipt-pages'), 'AdminReceiptPage'),
      },
    ]),
    {
      ...lazyPage(() => import('@/layouts/admin-layout'), 'AdminLayout'),
      children: [
        {
          index: true,
          ...lazyPage(() => import('@/pages/admin/admin-home-page'), 'AdminHomePage'),
        },
        withPermission('orders.view', [
          { path: 'orders', ...lazyPage(() => import('@/pages/admin/orders-page'), 'OrdersPage') },
        ]),
        withPermission('catalogue.view', [
          {
            path: 'products',
            ...lazyPage(() => import('@/pages/admin/products-page'), 'ProductsPage'),
          },
          {
            path: 'products/:productId',
            ...lazyPage(() => import('@/pages/admin/product-page'), 'ProductPage'),
          },
          {
            path: 'categories',
            ...lazyPage(() => import('@/pages/admin/categories-page'), 'CategoriesPage'),
          },
        ]),
        withPermission('catalogue.edit', [
          {
            path: 'products/new',
            ...lazyPage(() => import('@/pages/admin/product-page'), 'NewProductPage'),
          },
        ]),
        withPermission('content.edit', [
          {
            path: 'content',
            ...lazyPage(() => import('@/pages/admin/home-content-page'), 'HomeContentPage'),
          },
          {
            path: 'content/pages',
            ...lazyPage(() => import('@/pages/admin/content-list-pages'), 'PagesPage'),
          },
          {
            path: 'content/pages/new',
            ...lazyPage(() => import('@/pages/admin/content-editor-pages'), 'NewPagePage'),
          },
          {
            path: 'content/pages/:contentId',
            ...lazyPage(() => import('@/pages/admin/content-editor-pages'), 'EditPagePage'),
          },
          {
            path: 'content/posts',
            ...lazyPage(() => import('@/pages/admin/content-list-pages'), 'PostsPage'),
          },
          {
            path: 'content/posts/new',
            ...lazyPage(() => import('@/pages/admin/content-editor-pages'), 'NewPostPage'),
          },
          {
            path: 'content/posts/:contentId',
            ...lazyPage(() => import('@/pages/admin/content-editor-pages'), 'EditPostPage'),
          },
        ]),
        withPermission('reviews.moderate', [
          {
            path: 'reviews',
            ...lazyPage(() => import('@/pages/admin/reviews-page'), 'ReviewsPage'),
          },
        ]),
        withPermission('coupons.edit', [
          {
            path: 'coupons',
            ...lazyPage(() => import('@/pages/admin/coupons-page'), 'CouponsPage'),
          },
        ]),
        withPermission('payments.view', [
          {
            path: 'payments',
            ...lazyPage(() => import('@/pages/admin/payments-page'), 'PaymentsPage'),
          },
        ]),
        withPermission('customers.view', [
          {
            path: 'customers',
            ...lazyPage(() => import('@/pages/admin/customers-page'), 'CustomersPage'),
          },
          {
            path: 'newsletter',
            ...lazyPage(() => import('@/pages/admin/newsletter-page'), 'AdminNewsletterPage'),
          },
        ]),
        withPermission('staff.manage', [
          { path: 'staff', ...lazyPage(() => import('@/pages/admin/staff-page'), 'StaffPage') },
        ]),
        withPermission('activity.view', [
          {
            path: 'activity',
            ...lazyPage(() => import('@/pages/admin/activity-page'), 'ActivityPage'),
          },
        ]),
        withPermission('settings.edit', [
          {
            path: 'settings',
            ...lazyPage(() => import('@/pages/admin/settings-page'), 'SettingsPage'),
          },
          {
            path: 'assistant',
            ...lazyPage(() => import('@/pages/admin/assistant-page'), 'AssistantPage'),
          },
        ]),
        withPermission('integrations.edit', [
          {
            path: 'integrations',
            ...lazyPage(() => import('@/pages/admin/integrations-page'), 'IntegrationsPage'),
          },
        ]),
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
        { path: 'saved', ...lazyPage(() => import('@/pages/account/saved-page'), 'SavedPage') },
        {
          path: 'addresses',
          ...lazyPage(() => import('@/pages/account/addresses-page'), 'AddressesPage'),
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
        element: <RequireRole role="customer" />,
        children: [
          {
            path: 'account/orders/:orderId/receipt',
            ...lazyPage(() => import('@/pages/receipt-pages'), 'MyReceiptPage'),
          },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            element: <SignedOutOnly />,
            children: [
              { path: 'login', ...lazyPage(() => import('@/pages/login-page'), 'LoginPage') },
              {
                path: 'register',
                ...lazyPage(() => import('@/pages/register-page'), 'RegisterPage'),
              },
            ],
          },
          {
            path: 'forgot-password',
            ...lazyPage(() => import('@/pages/forgot-password-page'), 'ForgotPasswordPage'),
          },
          {
            path: 'reset-password',
            ...lazyPage(() => import('@/pages/reset-password-page'), 'ResetPasswordPage'),
          },
          {
            path: 'staff-invitation',
            ...lazyPage(() => import('@/pages/staff-invitation-page'), 'StaffInvitationPage'),
          },
        ],
      },
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'shop/*', ...lazyPage(() => import('@/pages/shop-page'), 'ShopPage') },
          { path: 'cart', ...lazyPage(() => import('@/pages/cart-page'), 'CartPage') },
          { path: 'blog', ...lazyPage(() => import('@/pages/blog-page'), 'BlogPage') },
          {
            path: 'newsletter',
            ...lazyPage(() => import('@/pages/newsletter-page'), 'NewsletterPage'),
          },
          { path: 'blog/:slug', ...lazyPage(() => import('@/pages/post-page'), 'PostPage') },
          {
            path: 'pages/:slug',
            ...lazyPage(() => import('@/pages/content-page'), 'ContentPage'),
          },
          {
            path: 'products/:slug',
            ...lazyPage(() => import('@/pages/product-page'), 'ProductPage'),
          },
          accountRoutes,
          {
            element: <RequireRole role="customer" />,
            children: [
              {
                path: 'checkout',
                ...lazyPage(() => import('@/pages/checkout-page'), 'CheckoutPage'),
              },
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
