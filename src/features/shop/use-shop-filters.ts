import { useNavigate, useParams, useSearchParams } from 'react-router';
import { getShopHref, readShopFilters, type ShopFilters } from './shop-filters';

/**
 * The category is the path of the address and the other filters its query, so Back, a refresh and a
 * shared link show the same list. Only the list loads again; the page stays.
 */
export function useShopFilters() {
  const { '*': categoryPath } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const filters = readShopFilters(params, categoryPath);

  function showFilters(next: ShopFilters, { replace = false } = {}) {
    void navigate(getShopHref(next), { replace, preventScrollReset: true });
  }

  return {
    filters,
    /** From links of the time before category pages, such as `/shop?category=rice`. */
    legacySlug: params.get('category') ?? undefined,
    showFilters,
  };
}
