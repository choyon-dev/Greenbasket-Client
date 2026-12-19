import { useState } from 'react';
import { Card } from '@/components/card';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ErrorNotice } from '@/components/error-notice';
import { useArchiveProduct, useSaveProduct, type AdminProduct } from './products-api';

function ArchiveDialog({ product, onClose }: { product: AdminProduct; onClose: () => void }) {
  const archive = useArchiveProduct(product.id, onClose);
  return (
    <ConfirmDialog
      title={`Archive ${product.name}?`}
      confirmLabel="Archive product"
      pendingLabel="Archiving…"
      isPending={archive.isPending}
      error={archive.error}
      onConfirm={() => archive.mutate(undefined)}
      onClose={onClose}
    >
      <p>It disappears from the shop. Existing orders keep it, and you can bring it back later.</p>
    </ConfirmDialog>
  );
}

export function ArchiveCard({ product }: { product: AdminProduct }) {
  const [isAsking, setIsAsking] = useState(false);
  const restore = useSaveProduct<{ isArchived: false }>(product.id);

  return (
    <Card
      title={product.isArchived ? 'This product is archived' : 'Archive'}
      description={
        product.isArchived
          ? 'Customers cannot see it. Bring it back to sell it again.'
          : 'Take the product out of the shop. You can bring it back later.'
      }
    >
      {restore.error && <ErrorNotice error={restore.error} />}
      {product.isArchived ? (
        <button
          type="button"
          className="btn btn-primary"
          disabled={restore.isPending}
          onClick={() => restore.mutate({ isArchived: false })}
        >
          {restore.isPending ? 'Saving…' : 'Bring back'}
        </button>
      ) : (
        <button type="button" className="btn" onClick={() => setIsAsking(true)}>
          Archive product
        </button>
      )}
      {isAsking && <ArchiveDialog product={product} onClose={() => setIsAsking(false)} />}
    </Card>
  );
}
