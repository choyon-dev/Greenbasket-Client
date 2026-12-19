import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import type { Category } from '@/features/categories/categories-api';
import { formatCount } from '@/lib/format';
import { useChangeProducts } from './products-api';

interface BulkActionsProps {
  ids: string[];
  isArchive: boolean;
  categories: Category[];
  /** Called when the selection is not needed any more. */
  onDone: () => void;
}

/** Changes all selected products at once. The server changes all of them or none. */
export function BulkActions({ ids, isArchive, categories, onDone }: BulkActionsProps) {
  const change = useChangeProducts(onDone);
  const [categoryId, setCategoryId] = useState('');
  const simpleActions = isArchive
    ? ([{ action: 'restore', label: 'Bring back' }] as const)
    : ([
        { action: 'publish', label: 'Publish' },
        { action: 'hide', label: 'Make drafts' },
        { action: 'archive', label: 'Archive' },
      ] as const);

  return (
    <div
      role="region"
      aria-label="Change selected products"
      className="sticky top-16 z-10 flex flex-col gap-3 rounded-box bg-tint-sky p-4 lg:top-4"
    >
      {change.error && <ErrorNotice error={change.error} />}
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-2 font-semibold">{formatCount(ids.length, 'product')} selected</p>
        {simpleActions.map(({ action, label }) => (
          <button
            key={action}
            type="button"
            className="btn btn-sm"
            disabled={change.isPending}
            onClick={() => change.mutate({ action, ids })}
          >
            {label}
          </button>
        ))}
        <select
          aria-label="Move to category"
          className="select w-auto select-sm"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">Move to category</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        {categoryId && (
          <button
            type="button"
            className="btn btn-sm"
            disabled={change.isPending}
            onClick={() => change.mutate({ action: 'move', ids, categoryId })}
          >
            Move
          </button>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={onDone}>
          Clear selection
        </button>
      </div>
    </div>
  );
}
