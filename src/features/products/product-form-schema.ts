import { z } from 'zod';
import { emptyToNull, takaSchema, toTakaText, wholeNumberSchema } from '@/lib/form-schemas';
import { optionalSlugSchema } from '@/lib/slug-schema';
import type { AdminProduct } from './products-api';

/** Search engines show about this much. */
export const MAX_SHORT_DESCRIPTION_LENGTH = 160;

const priceSchema = takaSchema.refine((paisa) => paisa > 0, 'Enter a price above zero.');

export const productFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter at least 2 characters.').max(120),
    shortDescription: emptyToNull(
      z
        .string()
        .max(MAX_SHORT_DESCRIPTION_LENGTH, `Use up to ${MAX_SHORT_DESCRIPTION_LENGTH} characters.`),
    ),
    description: z.string().trim().min(1, 'Describe the product.').max(5000),
    categoryId: z.string().min(1, 'Choose a category.'),
    unit: z.string().trim().min(1, 'Enter a unit such as 1 kg.').max(40),
    slug: optionalSlugSchema,
    sku: emptyToNull(
      z
        .string()
        .regex(
          /^[A-Za-z\d][A-Za-z\d_-]{1,39}$/,
          'Use 2 to 40 letters, numbers, hyphens or underscores.',
        ),
    ),
    regularPrice: priceSchema,
    sellingPrice: priceSchema,
    offerFrom: emptyToNull(z.string()),
    offerUntil: emptyToNull(z.string()),
    /** Only for a new product. Later, stock changes through a recorded adjustment. */
    stock: wholeNumberSchema,
    lowStockThreshold: emptyToNull(wholeNumberSchema),
    images: z.array(z.object({ url: z.string(), alt: z.string().trim().max(150) })),
    cutoutUrl: z.string().nullable(),
    isPublished: z.boolean(),
    isActive: z.boolean(),
  })
  .refine(({ regularPrice, sellingPrice }) => sellingPrice <= regularPrice, {
    path: ['sellingPrice'],
    message: 'The selling price cannot be above the regular price.',
  })
  .refine(({ offerFrom, offerUntil }) => !offerFrom || !offerUntil || offerFrom <= offerUntil, {
    path: ['offerUntil'],
    message: 'The offer cannot end before it starts.',
  });

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;

export function getFormDefaults(product?: AdminProduct): ProductFormInput {
  return {
    name: product?.name ?? '',
    shortDescription: product?.shortDescription ?? '',
    description: product?.description ?? '',
    categoryId: product?.categoryId ?? '',
    unit: product?.unit ?? '',
    slug: product?.slug ?? '',
    sku: product?.sku ?? '',
    regularPrice: toTakaText(product?.regularPrice),
    sellingPrice: toTakaText(product?.sellingPrice),
    offerFrom: product?.offerFrom ?? '',
    offerUntil: product?.offerUntil ?? '',
    stock: '0',
    lowStockThreshold: product ? String(product.lowStockThreshold) : '',
    images: product?.images ?? [],
    cutoutUrl: product?.cutoutUrl ?? null,
    isPublished: product?.isPublished ?? false,
    isActive: product?.isActive ?? true,
  };
}

/** The body for the server. Existing products keep their stock, and empty options are left out. */
export function toRequestBody(values: ProductFormValues, isNew: boolean) {
  const { stock, lowStockThreshold, ...fields } = values;
  return {
    ...fields,
    ...(isNew && { stock }),
    ...(lowStockThreshold !== null && { lowStockThreshold }),
  };
}
