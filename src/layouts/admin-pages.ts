import {
  Bot,
  ChartColumn,
  CreditCard,
  FileText,
  FolderTree,
  History,
  IdCard,
  Package,
  PlugZap,
  ReceiptText,
  Settings,
  Star,
  Mail,
  TicketPercent,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import type { Permission } from '@/features/session/permissions';

interface AdminPage {
  to: string;
  label: string;
  Icon: LucideIcon;
  permission: Permission;
}

/** The menu in its order. People see the pages that they may use, and start on the first one. */
export const ADMIN_PAGES: AdminPage[] = [
  { to: '/admin', label: 'Overview', Icon: ChartColumn, permission: 'dashboard.view' },
  { to: '/admin/orders', label: 'Orders', Icon: ReceiptText, permission: 'orders.view' },
  { to: '/admin/products', label: 'Products', Icon: Package, permission: 'catalogue.view' },
  { to: '/admin/categories', label: 'Categories', Icon: FolderTree, permission: 'catalogue.view' },
  { to: '/admin/content', label: 'Content', Icon: FileText, permission: 'content.edit' },
  { to: '/admin/reviews', label: 'Reviews', Icon: Star, permission: 'reviews.moderate' },
  { to: '/admin/coupons', label: 'Coupons', Icon: TicketPercent, permission: 'coupons.edit' },
  { to: '/admin/payments', label: 'Payments', Icon: CreditCard, permission: 'payments.view' },
  { to: '/admin/customers', label: 'Customers', Icon: UsersRound, permission: 'customers.view' },
  { to: '/admin/newsletter', label: 'Newsletter', Icon: Mail, permission: 'customers.view' },
  { to: '/admin/staff', label: 'Staff', Icon: IdCard, permission: 'staff.manage' },
  { to: '/admin/activity', label: 'Activity', Icon: History, permission: 'activity.view' },
  { to: '/admin/settings', label: 'Store settings', Icon: Settings, permission: 'settings.edit' },
  { to: '/admin/assistant', label: 'Assistant', Icon: Bot, permission: 'settings.edit' },
  {
    to: '/admin/integrations',
    label: 'Integrations',
    Icon: PlugZap,
    permission: 'integrations.edit',
  },
];
