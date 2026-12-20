import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { z } from 'zod';
import { apiPageRequest, toQueryString } from './api-client';

interface PageDataOptions<Item> {
  /** Lists below the same first key are refreshed together after a change. */
  queryKey: readonly string[];
  path: `/${string}`;
  schema: z.ZodType<Item>;
  params: Record<string, string | number | undefined>;
  refetchInterval?: number;
  enabled?: boolean;
}

/** Loads one page of a list and keeps the old page in place while the next one loads. */
export function usePageData<Item>({
  queryKey,
  path,
  schema,
  params,
  refetchInterval,
  enabled,
}: PageDataOptions<Item>) {
  return useQuery({
    queryKey: [...queryKey, params],
    queryFn: ({ signal }) => apiPageRequest(`${path}${toQueryString(params)}`, { schema, signal }),
    placeholderData: keepPreviousData,
    refetchInterval,
    enabled,
  });
}
