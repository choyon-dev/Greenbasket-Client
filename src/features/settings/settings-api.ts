import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

const settingsSchema = z.object({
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
  deliveryAreas: z.array(z.string()),
  deliveryNote: z.string().nullable(),
  acceptsCashOnDelivery: z.boolean(),
  acceptsCardPayment: z.boolean().default(true),
  isAcceptingOrders: z.boolean(),
  pausedMessage: z.string().nullable(),
  minimumOrderAmount: z.number().nullable(),
  defaultLowStockThreshold: z.number(),
  notificationEmail: z.string().nullable(),
  currency: z.string(),
  /** Whether Stripe keys are saved under Integrations. */
  isCardPaymentConnected: z.boolean().default(false),
});

export type StoreSettings = z.infer<typeof settingsSchema>;

export function useAdminSettings() {
  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: ({ signal }) => apiRequest('/admin/settings', { schema: settingsSchema, signal }),
  });
}

export function useSaveSettings(onSaved: (settings: StoreSettings) => void) {
  return useAdminMutation({
    mutationFn: (body: Partial<StoreSettings>) =>
      apiRequest('/admin/settings', { method: 'PATCH', body, schema: settingsSchema }),
    onSuccess: onSaved,
  });
}
