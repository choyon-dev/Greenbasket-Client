import { useNavigate, useParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { FormSkeleton } from '@/components/skeletons';
import { ArchiveCard } from '@/features/products/archive-card';
import { DuplicateCard } from '@/features/products/duplicate-card';
import { ProductForm } from '@/features/products/product-form';
import { VisibilityLabel } from '@/features/products/product-labels';
import { useAdminProduct } from '@/features/products/products-api';
import { StockCard } from '@/features/products/stock-card';
import { useCan } from '@/features/session/permissions';

export function NewProductPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="New product" />
      <ProductForm
        onSaved={({ id }) => void navigate(`/admin/products/${id}`, { replace: true })}
      />
    </>
  );
}

export function ProductPage() {
  const { productId = '' } = useParams();
  const { data: product, error, refetch } = useAdminProduct(productId);
  const can = useCan();

  if (!product) {
    return (
      <>
        <PageHeader title="Product" />
        {error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <FormSkeleton label="Loading the product" />
        )}
      </>
    );
  }
  return (
    <>
      <PageHeader title={product.name} action={<VisibilityLabel product={product} />} />
      <ProductForm
        key={product.id}
        product={product}
        aside={
          <>
            <StockCard product={product} />
            {can('catalogue.edit') && (
              <>
                <DuplicateCard product={product} />
                <ArchiveCard product={product} />
              </>
            )}
          </>
        }
      />
    </>
  );
}
