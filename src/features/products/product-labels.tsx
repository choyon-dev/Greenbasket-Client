import { STOCK_STATUS_LABELS, type AdminProduct, type StockStatus } from './products-api';

const STOCK_TINTS: Record<StockStatus, string> = {
  in_stock: 'bg-tint-mint',
  low_stock: 'bg-tint-butter',
  out_of_stock: 'bg-tint-peach',
};

const LABEL_CLASSES = 'inline-block rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap';

export function StockLabel({ status }: { status: StockStatus }) {
  return (
    <span className={`${LABEL_CLASSES} ${STOCK_TINTS[status]}`}>{STOCK_STATUS_LABELS[status]}</span>
  );
}

function getVisibility({
  isArchived,
  isPublished,
  isActive,
}: Pick<AdminProduct, 'isArchived' | 'isPublished' | 'isActive'>) {
  if (isArchived) return { text: 'Archived', tint: 'bg-tint-plum' };
  if (!isPublished) return { text: 'Draft', tint: 'bg-base-200' };
  if (!isActive) return { text: 'Not for sale', tint: 'bg-tint-butter' };
  return { text: 'In the shop', tint: 'bg-tint-mint' };
}

export function VisibilityLabel({ product }: { product: AdminProduct }) {
  const { text, tint } = getVisibility(product);
  return <span className={`${LABEL_CLASSES} ${tint}`}>{text}</span>;
}
