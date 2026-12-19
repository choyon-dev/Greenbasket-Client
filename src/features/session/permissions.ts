import { useCurrentUser } from './use-current-user';

/** The permissions that the client asks for. The server decides who has them. */
export type Permission =
  | 'dashboard.view'
  | 'orders.view'
  | 'orders.advance'
  | 'orders.cancel'
  | 'orders.collectCash'
  | 'orders.note'
  | 'orders.export'
  | 'payments.view'
  | 'payments.refund'
  | 'catalogue.view'
  | 'catalogue.edit'
  | 'stock.edit'
  | 'content.edit'
  | 'reviews.moderate'
  | 'coupons.edit'
  | 'customers.view'
  | 'customers.edit'
  | 'settings.edit'
  | 'integrations.edit'
  | 'staff.manage'
  | 'activity.view';

/**
 * Tells what the signed-in person may do. This only hides what would not work: the server checks
 * every request again.
 */
export function useCan(): (permission: Permission) => boolean {
  const { data: user } = useCurrentUser();
  return (permission) => user?.permissions.includes(permission) ?? false;
}
