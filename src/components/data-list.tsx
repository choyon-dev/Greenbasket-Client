import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { Page } from '@/lib/api-client';
import { EmptyState } from './empty-state';
import { ErrorNotice } from './error-notice';
import { Pagination } from './pagination';
import { ListSkeleton } from './skeletons';

interface DataListProps<Item> {
  query: UseQueryResult<Page<Item>>;
  /** Names the content for screen readers while it loads, for example "orders". */
  name: string;
  empty: { title: string; description: string; action?: ReactNode };
  onPageChange: (page: number) => void;
  children: (items: Item[]) => ReactNode;
}

/** The four states of every list: loading, failed, empty and filled. */
export function DataList<Item>({
  query,
  name,
  empty,
  onPageChange,
  children,
}: DataListProps<Item>) {
  const { data, error, refetch, isPlaceholderData } = query;

  if (!data) {
    return error ? (
      <ErrorNotice error={error} onRetry={() => void refetch()} />
    ) : (
      <ListSkeleton label={`Loading ${name}`} />
    );
  }
  return (
    <div
      aria-busy={isPlaceholderData}
      className={`flex flex-col gap-6 ${isPlaceholderData ? 'opacity-60' : ''}`}
    >
      {data.items.length > 0 ? children(data.items) : <EmptyState {...empty} />}
      <Pagination meta={data.meta} onPageChange={onPageChange} />
    </div>
  );
}
