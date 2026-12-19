import { useMutation } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { ErrorNotice } from '@/components/error-notice';
import { apiDownload, toQueryString } from '@/lib/api-client';

/** Saves the orders that match the current filters as a file for a spreadsheet program. */
export function ExportOrdersButton({ filters }: { filters: Record<string, string> }) {
  const download = useMutation({
    mutationFn: () => apiDownload(`/admin/orders/export${toQueryString(filters)}`, 'orders.csv'),
  });
  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        className="btn"
        disabled={download.isPending}
        onClick={() => download.mutate()}
      >
        <Download aria-hidden="true" className="size-5" />
        {download.isPending ? 'Preparing…' : 'Export CSV'}
      </button>
      {download.error && <ErrorNotice error={download.error} />}
    </div>
  );
}
