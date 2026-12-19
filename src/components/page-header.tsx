import type { ReactNode } from 'react';
import { PageTitle } from '@/features/store/page-title';

interface PageHeaderProps {
  title: string;
  /** The main action of the page. */
  action?: ReactNode;
}

export function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-4">
      <PageTitle title={title} />
      <h1 className="text-3xl font-semibold">{title}</h1>
      {action}
    </div>
  );
}
