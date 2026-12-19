import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';

const featuresSchema = z.object({
  isGoogleSignInEnabled: z.boolean(),
  isOnlinePaymentEnabled: z.boolean(),
});

/** Optional features depend on the keys that the server has. */
export function useStoreFeatures() {
  return useQuery({
    queryKey: ['store-features'],
    queryFn: ({ signal }) => apiRequest('/settings', { schema: featuresSchema, signal }),
    staleTime: Infinity,
  });
}
