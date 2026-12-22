import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { usePageData } from '@/lib/use-page-data';
import { aisleColourSchema } from './aisle-colour';

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  shortDescription: z.string().nullable(),
  description: z.string(),
  categoryId: z.string(),
  images: z.array(z.object({ url: z.string(), alt: z.string() })),
  cutoutUrl: z.string().nullable(),
  unit: z.string(),
  regularPrice: z.number(),
  /** What a customer pays now. */
  sellingPrice: z.number(),
  discountPercent: z.number(),
  offerUntil: z.string().nullable(),
  stock: z.number(),
  stockStatus: z.enum(['in_stock', 'low_stock', 'out_of_stock']),
  ratingAverage: z.number().nullable(),
  ratingCount: z.number(),
});

export type Product = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  /** Null at the top of the tree. */
  parentId: z.string().nullable(),
  /** Below /shop, such as `rice-grains/rice`. */
  path: z.string(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  colour: aisleColourSchema,
});

export type Category = z.infer<typeof categorySchema>;

/**
 * Shoppers with the shop open see an aisle that the dashboard changed within a minute. The tab of
 * the dashboard refreshes everything after each change: `use-admin-mutation.ts`.
 */
const CATEGORIES_STALE_MS = 60_000;

export function useCategories() {
  return useQuery({
    queryKey: ['catalogue', 'categories'],
    queryFn: ({ signal }) => apiRequest('/categories', { schema: z.array(categorySchema), signal }),
    staleTime: CATEGORIES_STALE_MS,
  });
}

/** As the server reads them: prices in paisa, flags as `'true'`. */
export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: 'true';
  discounted?: 'true';
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export function useProducts(filters: ProductFilters, { enabled = true } = {}) {
  return usePageData({
    queryKey: ['catalogue', 'products'],
    path: '/products',
    schema: productSchema,
    params: { ...filters },
    enabled,
  });
}

export const getProductPath = (slug: string) => `/products/${slug}`;

const productDetailsSchema = z.object({
  product: productSchema,
  /** In stock, from the same aisle. */
  related: z.array(productSchema),
});

export type ProductDetails = z.infer<typeof productDetailsSchema>;

export const fetchProductDetails = (slugOrId: string, signal?: AbortSignal) =>
  apiRequest(`/products/${slugOrId}`, { schema: productDetailsSchema, signal });

/** Also finds a product by its ID. */
export async function fetchProduct(slugOrId: string): Promise<Product> {
  const { product } = await fetchProductDetails(slugOrId);
  return product;
}

export function useProductDetails(slug: string) {
  return useQuery({
    queryKey: ['catalogue', 'product', slug],
    queryFn: ({ signal }) => fetchProductDetails(slug, signal),
  });
}
