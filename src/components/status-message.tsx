import type { ReactNode } from 'react';
import { PageTitle } from '@/features/store/page-title';

interface StatusMessageProps {
  title: string;
  description: string;
  /** A link or button that gives the visitor a way forward. */
  action?: ReactNode;
}

/** Shared layout for full-page states such as not found, forbidden, empty and failed. */
export function StatusMessage({ title, description, action }: StatusMessageProps) {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-24 text-center">
      <PageTitle title={title} />
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-base-content/80">{description}</p>
      {action}
    </section>
  );
}
