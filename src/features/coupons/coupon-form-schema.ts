import { z } from 'zod';
import { emptyToNull, takaSchema, toTakaText, wholeNumberSchema } from '@/lib/form-schemas';
import type { Coupon, CouponInput } from './coupons-api';

const limitSchema = emptyToNull(
  wholeNumberSchema.refine((count) => count > 0, 'Enter a number above zero, or leave it empty.'),
);
const amountSchema = emptyToNull(
  takaSchema.refine((paisa) => paisa > 0, 'Enter an amount above zero, or leave it empty.'),
);
const daySchema = emptyToNull(z.string());

/** The meaning of the value depends on the type: whole percent, or an amount in taka. */
const valueSchemas = {
  percent: wholeNumberSchema.refine(
    (percent) => percent >= 1 && percent <= 100,
    'Enter a whole number from 1 to 100.',
  ),
  amount: takaSchema.refine((paisa) => paisa > 0, 'Enter an amount above zero.'),
};

export const couponFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z\d][A-Z\d-]{2,29}$/, 'Use 3 to 30 letters, numbers or hyphens.'),
    type: z.enum(['percent', 'amount']),
    value: z.string(),
    minSubtotal: amountSchema,
    maxDiscount: amountSchema,
    startsOn: daySchema,
    endsOn: daySchema,
    usageLimit: limitSchema,
    limitPerCustomer: limitSchema,
    isActive: z.boolean(),
  })
  .refine(({ startsOn, endsOn }) => !startsOn || !endsOn || startsOn <= endsOn, {
    path: ['endsOn'],
    message: 'The coupon cannot end before it starts.',
  })
  .transform((values, context): CouponInput => {
    const value = valueSchemas[values.type].safeParse(values.value);
    if (!value.success) {
      const message = value.error.issues[0]?.message ?? 'Enter a number.';
      context.addIssue({ code: 'custom', path: ['value'], message });
      return z.NEVER;
    }
    // A largest discount makes sense only for a percentage.
    const maxDiscount = values.type === 'percent' ? values.maxDiscount : null;
    return { ...values, value: value.data, maxDiscount };
  });

export type CouponFormInput = z.input<typeof couponFormSchema>;

export function getCouponDefaults(coupon?: Coupon): CouponFormInput {
  return {
    code: coupon?.code ?? '',
    type: coupon?.type ?? 'percent',
    value: coupon
      ? coupon.type === 'percent'
        ? String(coupon.value)
        : toTakaText(coupon.value)
      : '',
    minSubtotal: toTakaText(coupon?.minSubtotal),
    maxDiscount: toTakaText(coupon?.maxDiscount),
    startsOn: coupon?.startsOn ?? '',
    endsOn: coupon?.endsOn ?? '',
    usageLimit: coupon?.usageLimit?.toString() ?? '',
    limitPerCustomer: coupon ? (coupon.limitPerCustomer?.toString() ?? '') : '1',
    isActive: coupon?.isActive ?? true,
  };
}
