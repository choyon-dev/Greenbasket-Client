import { useNavigate } from 'react-router';
import { Card } from '@/components/card';
import { ErrorNotice } from '@/components/error-notice';
import { useDuplicateProduct, type AdminProduct } from './products-api';

export function DuplicateCard({ product }: { product: AdminProduct }) {
  const navigate = useNavigate();
  const duplicate = useDuplicateProduct(
    product.id,
    ({ id }) => void navigate(`/admin/products/${id}`),
  );
  return (
    <Card
      title="Similar product"
      description="Makes a draft with the same texts, pictures and prices, but without stock."
    >
      {duplicate.error && <ErrorNotice error={duplicate.error} />}
      <button
        type="button"
        className="btn"
        disabled={duplicate.isPending}
        onClick={() => duplicate.mutate(undefined)}
      >
        {duplicate.isPending ? 'Copying…' : 'Duplicate product'}
      </button>
    </Card>
  );
}
