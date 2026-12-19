import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '@/lib/format';
import type { PageMeta } from '@/lib/api-client';

interface PaginationProps {
  meta: PageMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const { page, limit, totalItems, totalPages } = meta;
  if (totalItems === 0) return null;

  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, totalItems);

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4">
      <p className="text-sm tabular-nums">
        {formatNumber(first)} to {formatNumber(last)} of {formatNumber(totalItems)}
      </p>
      {totalPages > 1 && (
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </nav>
  );
}
