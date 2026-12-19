import { ErrorNotice } from '@/components/error-notice';
import { useSaveProduct, type AdminProduct } from './products-api';

/** Publishes or hides a product without opening it. */
export function PublishSwitch({ product }: { product: AdminProduct }) {
  const save = useSaveProduct<{ isPublished: boolean }>(product.id);
  return (
    // Above the click area that covers the row.
    <div className="relative">
      <input
        type="checkbox"
        role="switch"
        aria-label={`Publish ${product.name}`}
        className="toggle toggle-primary"
        // Shows the wish at once. The list then loads the saved state.
        checked={save.isPending ? save.variables.isPublished : product.isPublished}
        disabled={save.isPending}
        onChange={(event) => save.mutate({ isPublished: event.target.checked })}
      />
      {save.error && <ErrorNotice error={save.error} />}
    </div>
  );
}
