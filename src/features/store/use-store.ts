import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';

const storeSchema = z.object({
  storeName: z.string(),
  logoUrl: z.string().nullable(),
  contact: z.object({
    email: z.string().nullable(),
    phone: z.string().nullable(),
    address: z.string().nullable(),
  }),
  businessHours: z.string().nullable(),
  supportInfo: z.string().nullable(),
  isGoogleSignInEnabled: z.boolean(),
  isOnlinePaymentEnabled: z.boolean(),
});

export const STORE_QUERY_KEY = ['store'];

/** Name, logo and contact come from the store settings, and optional features from the server keys. */
export function useStore() {
  return useQuery({
    queryKey: STORE_QUERY_KEY,
    queryFn: ({ signal }) => apiRequest('/settings', { schema: storeSchema, signal }),
    staleTime: 5 * 60_000,
  });
}
