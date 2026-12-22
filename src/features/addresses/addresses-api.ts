import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { currentUserSchema } from '@/features/session/use-current-user';
import { useCartOwner } from '@/features/cart/use-cart';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

export const savedAddressSchema = z.object({
  id: z.string(),
  label: z.string(),
  name: z.string(),
  phone: z.string(),
  addressLine: z.string(),
  area: z.string(),
  city: z.string(),
});

export type SavedAddress = z.infer<typeof savedAddressSchema>;
export type SavedAddressInput = Omit<SavedAddress, 'id'>;

export const MAX_SAVED_ADDRESSES = 5;
const listSchema = z.array(savedAddressSchema);

export function useSavedAddresses() {
  const { kind } = useCartOwner();
  return useQuery({
    queryKey: ['saved-addresses'],
    queryFn: ({ signal }) => apiRequest('/me/addresses', { schema: listSchema, signal }),
    enabled: kind === 'customer',
  });
}

// These change only the own account. The helper reloads what is on the screen afterwards.
export function useAddAddress(onDone: () => void) {
  return useAdminMutation({
    mutationFn: (body: SavedAddressInput) =>
      apiRequest('/me/addresses', { method: 'POST', body, schema: listSchema }),
    onSuccess: onDone,
  });
}

export function useChangeAddress(id: string, onDone: () => void) {
  return useAdminMutation({
    mutationFn: (body: SavedAddressInput) =>
      apiRequest(`/me/addresses/${id}`, { method: 'PUT', body, schema: listSchema }),
    onSuccess: onDone,
  });
}

export function useRemoveAddress() {
  return useAdminMutation({
    mutationFn: (id: string) =>
      apiRequest(`/me/addresses/${id}`, { method: 'DELETE', schema: listSchema }),
  });
}

export function useMakeDefaultAddress() {
  return useAdminMutation({
    mutationFn: (id: string) =>
      apiRequest(`/me/addresses/${id}/default`, { method: 'POST', schema: currentUserSchema }),
  });
}
