import type { ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { ApiStatusBanner } from '@/features/health/api-status-banner';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/** `children` replaces the routed page when the router renders an error. */
export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-base-100 text-base-content">
      <a href="#main" className="btn btn-primary absolute top-2 left-2 z-50 not-focus:sr-only">
        Skip to content
      </a>
      <ApiStatusBanner />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children ?? <Outlet />}
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </div>
  );
}
