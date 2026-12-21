import { z } from 'zod';
import type { ProductFilters } from '@/features/catalogue/catalogue-api';
import { PAISA_PER_TAKA } from '@/lib/format';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
] as const;

export type Sort = (typeof SORT_OPTIONS)[number]['value'];

const DEFAULT_SORT: Sort = 'newest';

/** Divides into rows of two, three and four. */
export const SHOP_PAGE_SIZE = 24;

/** What the address of the shop says. Prices are whole taka, as people type them. */
export interface ShopFilters {
  search: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  discounted: boolean;
  sort: Sort;
  page: number;
}

const takaSchema = z.coerce.number().int().min(0).optional().catch(undefined);
const flagSchema = z
  .string()
  .optional()
  .transform((value) => value === 'true');

/** An address that someone typed or changed never breaks the page: a wrong value is left out. */
const addressSchema = z.object({
  search: z.string().trim().max(100).catch('').default(''),
  category: z.string().trim().min(1).max(100).optional().catch(undefined),
  minPrice: takaSchema,
  maxPrice: takaSchema,
  inStock: flagSchema,
  discounted: flagSchema,
  sort: z
    .enum(SORT_OPTIONS.map(({ value }) => value))
    .catch(DEFAULT_SORT)
    .default(DEFAULT_SORT),
  page: z.coerce.number().int().min(1).catch(1).default(1),
});

export function readShopFilters(params: URLSearchParams): ShopFilters {
  const filters = addressSchema.parse(
    Object.fromEntries([...params].filter(([, value]) => value !== '')),
  );
  // Prices the wrong way round still mean the range between them.
  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    return { ...filters, minPrice: filters.maxPrice, maxPrice: filters.minPrice };
  }
  return filters;
}

/** Leaves out what is the default, so the address stays short. */
export function writeShopFilters(filters: ShopFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category) params.set('category', filters.category);
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
  if (filters.inStock) params.set('inStock', 'true');
  if (filters.discounted) params.set('discounted', 'true');
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

/** Any change to what the list shows starts again at its first page. */
export function changeShopFilters(
  filters: ShopFilters,
  change: Partial<Omit<ShopFilters, 'page'>>,
): ShopFilters {
  return { ...filters, ...change, page: 1 };
}

export const NO_FILTERS: Omit<ShopFilters, 'sort' | 'page'> = {
  search: '',
  category: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  inStock: false,
  discounted: false,
};

/** The filters in the panel, which the button on a phone counts. The search shows elsewhere. */
export function countPanelFilters(filters: ShopFilters): number {
  return [
    filters.category !== undefined,
    filters.minPrice !== undefined || filters.maxPrice !== undefined,
    filters.inStock,
    filters.discounted,
  ].filter(Boolean).length;
}

export function hasAnyFilter(filters: ShopFilters): boolean {
  return countPanelFilters(filters) > 0 || filters.search !== '';
}

/**
 * An old link may name an aisle that the shop no longer has. Then the list shows every aisle, and
 * the page says why. `slugs` is undefined while the aisles load.
 */
export function leaveOutMissingAisle(
  filters: ShopFilters,
  slugs: string[] | undefined,
): { filters: ShopFilters; isAisleMissing: boolean } {
  const isAisleMissing =
    filters.category !== undefined && slugs !== undefined && !slugs.includes(filters.category);
  return {
    filters: isAisleMissing ? { ...filters, category: undefined } : filters,
    isAisleMissing,
  };
}

/** What the server reads: prices in paisa. */
export function toProductQuery(filters: ShopFilters): ProductFilters {
  const { minPrice, maxPrice, inStock, discounted, ...rest } = filters;
  return {
    ...rest,
    limit: SHOP_PAGE_SIZE,
    minPrice: minPrice === undefined ? undefined : minPrice * PAISA_PER_TAKA,
    maxPrice: maxPrice === undefined ? undefined : maxPrice * PAISA_PER_TAKA,
    inStock: inStock ? ('true' as const) : undefined,
    discounted: discounted ? ('true' as const) : undefined,
  };
}

/**
 * The page numbers to offer: the first, the last, and those around the open one. `null` stands
 * for the ones left out.
 */
export function getPageNumbers(page: number, totalPages: number): (number | null)[] {
  const NEIGHBOURS = 1;
  const numbers: (number | null)[] = [];
  for (let number = 1; number <= totalPages; number += 1) {
    const isNear = Math.abs(number - page) <= NEIGHBOURS;
    if (number === 1 || number === totalPages || isNear) {
      numbers.push(number);
    } else if (numbers.at(-1) !== null) {
      numbers.push(null);
    }
  }
  return numbers;
}
