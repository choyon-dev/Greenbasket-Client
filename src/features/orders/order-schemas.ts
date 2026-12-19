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
  paymentExpiresAt: z.string().nullable(),
  createdAt: z.string(),
});

const adminActionsSchema = z.object({
  nextStatus: orderStatusSchema.nullable(),
  canCancel: z.boolean(),
  canCollectCash: z.boolean(),
});

export const adminOrderSummarySchema = orderSummarySchema.extend({
  actions: adminActionsSchema,
  customerName: z.string(),
  customerEmail: z.string(),
  area: z.string(),
});

const paymentSchema = z.object({
  id: z.string(),
  refundStatus: z.enum(['none', 'required', 'completed']),
});

const statusChangeSchema = z.object({
  status: orderStatusSchema,
  changedAt: z.string(),
  reason: z.string().nullable(),
});

const orderDetailsSchema = orderSummarySchema.extend({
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
  couponCode: z.string().nullable(),
  deliveryCharge: z.number(),
  statusHistory: z.array(statusChangeSchema),
});

export const customerOrderDetailsSchema = orderDetailsSchema.extend({
  canCustomerCancel: z.boolean(),
  canPayOnline: z.boolean(),
  payments: z.array(paymentSchema),
});

export const adminOrderDetailsSchema = orderDetailsSchema.extend({
  actions: adminActionsSchema,
  customerId: z.string(),
  customerEmail: z.string(),
  /** Only the administrator sees who made a change. Null means the system. */
  statusHistory: z.array(
    statusChangeSchema.extend({
      changedBy: z.object({ name: z.string(), role: z.enum(['customer', 'admin']) }).nullable(),
    }),
  ),
  payments: z.array(paymentSchema.extend({ isHighRisk: z.boolean() })),
  notes: z.array(
    z.object({
      text: z.string(),
      author: z.object({ name: z.string() }).nullable(),
      createdAt: z.string(),
    }),
  ),
});

export const orderCountsSchema = z.object({
  total: z.number(),
  byStatus: z.record(orderStatusSchema, z.number()),
});

export type OrderPreviewItem = z.infer<typeof orderSummarySchema>['previewItems'][number];
export type OrderSummary = z.infer<typeof orderSummarySchema>;
export type OrderDetails = z.infer<typeof orderDetailsSchema>;
export type CustomerOrderDetails = z.infer<typeof customerOrderDetailsSchema>;
export type OrderCounts = z.infer<typeof orderCountsSchema>;
export type AdminOrderSummary = z.infer<typeof adminOrderSummarySchema>;
export type AdminOrderDetails = z.infer<typeof adminOrderDetailsSchema>;
