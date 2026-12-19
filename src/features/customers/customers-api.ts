import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { orderCountsSchema, orderSummarySchema } from '@/features/orders/order-schemas';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 12;

const statusSchema = z.enum(['active', 'inactive']);
type CustomerStatus = z.infer<typeof statusSchema>;

export const CUSTOMER_STATUS_LABELS: Record<CustomerStatus, string> = {
  active: 'Active',
  inactive: 'Deactivated',
};

const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  address: z.object({ addressLine: z.string(), area: z.string(), city: z.string() }).nullable(),
  status: statusSchema,
  createdAt: z.string(),
});

const customerDetailsSchema = customerSchema.extend({
  orders: orderCountsSchema,
  recentOrders: z.array(orderSummarySchema),
});

export type Customer = z.infer<typeof customerSchema>;
export type CustomerDetails = z.infer<typeof customerDetailsSchema>;

export function useCustomers(filters: Record<string, string | number>) {
  return usePageData({
    queryKey: ['admin', 'customers'],
    path: '/admin/customers',
    schema: customerSchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ['admin', 'customer', id],
    queryFn: ({ signal }) =>
      apiRequest(`/admin/customers/${id}`, { schema: customerDetailsSchema, signal }),
  });
}

export function useSetCustomerStatus(id: string, onSaved: () => void) {
  return useAdminMutation({
    mutationFn: (status: CustomerStatus) =>
      apiRequest(`/admin/customers/${id}/status`, {
        method: 'PATCH',
        body: { status },
        schema: customerSchema,
      }),
    onSuccess: onSaved,
  });
}
