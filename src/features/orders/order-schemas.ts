import { z } from 'zod';
import { orderStatusSchema, paymentMethodSchema, paymentStatusSchema } from './order-status';

export const orderSummarySchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: orderStatusSchema,
  paymentMethod: paymentMethodSchema,
  paymentStatus: paymentStatusSchema,
  itemCount: z.number(),
  productCount: z.number(),
  previewItems: z.array(z.object({ name: z.string(), imageUrl: z.string().nullable() })),
  grandTotal: z.number(),
  createdAt: z.string(),
});

export const adminOrderSummarySchema = orderSummarySchema.extend({
  customerName: z.string(),
  customerEmail: z.string(),
  area: z.string(),
});

export const adminOrderDetailsSchema = orderSummarySchema.extend({
  customerEmail: z.string(),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      imageUrl: z.string().nullable(),
      unit: z.string(),
      unitPrice: z.number(),
      quantity: z.number(),
      lineTotal: z.number(),
    }),
  ),
  delivery: z.object({
    name: z.string(),
    phone: z.string(),
    addressLine: z.string(),
    area: z.string(),
    city: z.string(),
    note: z.string().nullable(),
  }),
  itemsSubtotal: z.number(),
  productSavings: z.number(),
  discount: z.number(),
  deliveryCharge: z.number(),
  statusHistory: z.array(
    z.object({ status: orderStatusSchema, changedAt: z.string(), reason: z.string().nullable() }),
  ),
  payments: z.array(
    z.object({
      id: z.string(),
      refundStatus: z.enum(['none', 'required', 'completed']),
      isHighRisk: z.boolean(),
    }),
  ),
});

export type OrderPreviewItem = z.infer<typeof orderSummarySchema>['previewItems'][number];
export type AdminOrderSummary = z.infer<typeof adminOrderSummarySchema>;
export type AdminOrderDetails = z.infer<typeof adminOrderDetailsSchema>;
