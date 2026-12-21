import { z } from 'zod';
import type { CurrentUser } from '@/features/session/use-current-user';
import { nameSchema, phoneSchema } from '@/lib/form-schemas';

/** The same limits as the server. */
const text = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `Enter the ${label}.`).max(max, `Use at most ${max} characters.`);

export const PAYMENT_METHODS = ['cod', 'stripe'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const checkoutFormSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  addressLine: text(5, 200, 'house, road and number'),
  area: text(2, 80, 'area'),
  city: text(2, 80, 'city'),
  note: z.string().trim().max(300, 'Use at most 300 characters.'),
  /** Keeps the phone and address for the next order. */
  isSavingAddress: z.boolean(),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

/** What the customer gave last time, so a second order takes a moment. */
export function getCheckoutDefaults(user: CurrentUser): CheckoutFormValues {
  return {
    name: user.name,
    phone: user.phone ?? '',
    addressLine: user.address?.addressLine ?? '',
    area: user.address?.area ?? '',
    city: user.address?.city ?? '',
    note: '',
    isSavingAddress: true,
    paymentMethod: 'cod',
  };
}
