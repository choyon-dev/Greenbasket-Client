import { createContext, useContext } from 'react';

/**
 * True inside a preview of the shop in the dashboard. Controls then look as a customer sees them,
 * also for staff, and never touch the cart.
 */
export const ShopPreviewContext = createContext(false);

export function useIsShopPreview(): boolean {
  return useContext(ShopPreviewContext);
}
