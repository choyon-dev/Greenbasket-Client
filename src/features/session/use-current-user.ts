import { queryOptions, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { ApiError, apiRequest } from '@/lib/api-client';

export const currentUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['customer', 'admin']),
  /** What a staff member may do. Empty for customers. */
  permissions: z.array(z.string()),
  phone: z.string().nullable(),
  photoUrl: z.string().nullable(),
  address: z.object({ addressLine: z.string(), area: z.string(), city: z.string() }).nullable(),
});

export type CurrentUser = z.infer<typeof currentUserSchema>;

/** Null means "not signed in". Every other failure stays an error, so nobody is sent to login by mistake. */
async function fetchCurrentUser(signal: AbortSignal): Promise<CurrentUser | null> {
  try {
    return await apiRequest('/me', { schema: currentUserSchema, signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const currentUserQuery = queryOptions({
  queryKey: ['current-user'],
  queryFn: ({ signal }) => fetchCurrentUser(signal),
  staleTime: 5 * 60_000,
});

export function useCurrentUser() {
  return useQuery(currentUserQuery);
}
