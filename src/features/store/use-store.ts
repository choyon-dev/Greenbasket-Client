import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import { apiRequest } from '@/lib/api-client';

const storeSchema = z.object({
  storeName: z.string(),
  shortDescription: z.string().nullable(),
  logoUrl: z.string().nullable(),
  brandColour: aisleColourSchema,
  contact: z.object({
    email: z.string().nullable(),
    phone: z.string().nullable(),
    address: z.string().nullable(),
  }),
  businessHours: z.string().nullable(),
  supportInfo: z.string().nullable(),
  socialLinks: z.array(z.object({ label: z.string(), url: z.string() })),
  deliveryCharge: z.number(),
  freeDeliveryThreshold: z.number().nullable(),
  acceptsCashOnDelivery: z.boolean(),
  isAcceptingOrders: z.boolean(),
  pausedMessage: z.string().nullable(),
  minimumOrderAmount: z.number().nullable(),
  isGoogleSignInEnabled: z.boolean(),
  isOnlinePaymentEnabled: z.boolean(),
  isAssistantEnabled: z.boolean(),
  hasBlog: z.boolean(),
  hasNewsletter: z.boolean(),
  canUploadImages: z.boolean(),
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
