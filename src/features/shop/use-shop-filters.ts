import { useSearchParams } from 'react-router';
import { readShopFilters, writeShopFilters, type ShopFilters } from './shop-filters';

/** The filters live in the address, so Back, a refresh and a shared link show the same list. */
export function useShopFilters() {
  const [params, setParams] = useSearchParams();
  const filters = readShopFilters(params);

  function showFilters(next: ShopFilters, { replace = false } = {}) {
    setParams(writeShopFilters(next), { replace, preventScrollReset: true });
  }

  return { filters, showFilters };
}
