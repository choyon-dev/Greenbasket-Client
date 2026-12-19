import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import { OrderButtons } from '@/components/order-buttons';
import { PageHeader } from '@/components/page-header';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { ListSkeleton } from '@/components/skeletons';
import {
  useAdminCategories,
  useArrangeCategories,
  useDeleteCategory,
  type Category,
} from '@/features/categories/categories-api';
import { CategoryPanel } from '@/features/categories/category-panel';
import { useCan } from '@/features/session/permissions';
import { moveItem } from '@/lib/move-item';
import { useUrlFilters } from '@/lib/use-url-filters';

const NEW = 'new';

function DeleteCategoryDialog({ category, onClose }: { category: Category; onClose: () => void }) {
  const deletion = useDeleteCategory(onClose);
  return (
    <ConfirmDialog
      title={`Delete ${category.name}?`}
      confirmLabel="Delete category"
      pendingLabel="Deleting…"
      isPending={deletion.isPending}
      error={deletion.error}
      onConfirm={() => deletion.mutate(category.id)}
      onClose={onClose}
    >
      <p>This cannot be undone. It works only when no product uses the category.</p>
    </ConfirmDialog>
  );
}

export function CategoriesPage() {
  const { data: categories, error, refetch } = useAdminCategories();
  const { openId, open, close } = useUrlFilters([]);
  const [categoryToDelete, setCategoryToDelete] = useState<Category>();
  const openCategory = categories?.find(({ id }) => id === openId);

  const can = useCan();
  const canEdit = can('catalogue.edit');
  const newButton = canEdit && (
    <button type="button" className="btn btn-primary" onClick={() => open(NEW)}>
      <Plus aria-hidden="true" className="size-5" />
      New category
    </button>
  );
  const renderName = (category: Category) => (
    <div className="flex items-center gap-3">
      <ProductThumbnail name={category.name} imageUrl={category.imageUrl} />
      {canEdit ? (
        <button type="button" className={ROW_ACTION_CLASSES} onClick={() => open(category.id)}>
          {category.name}
        </button>
      ) : (
        <p className="font-semibold">{category.name}</p>
      )}
    </div>
  );
  const renderVisibility = ({ isActive }: Category) => (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium ${isActive ? 'bg-tint-mint' : 'bg-base-200'}`}
    >
      {isActive ? 'In the shop' : 'Hidden'}
    </span>
  );
  const arrangement = useArrangeCategories();
  const renderOrder = (category: Category) =>
    categories && (
      <OrderButtons
        name={category.name}
        index={categories.indexOf(category)}
        count={categories.length}
        isDisabled={arrangement.isPending}
        onMove={(from, to) =>
          arrangement.mutate(moveItem(categories, from, to).map(({ id }) => id))
        }
      />
    );
  const renderDelete = (category: Category) => (
    <button
      type="button"
      aria-label={`Delete ${category.name}`}
      // Above the click area that covers the row.
      className="btn relative btn-circle btn-ghost"
      onClick={() => setCategoryToDelete(category)}
    >
      <Trash2 aria-hidden="true" className="size-5" />
    </button>
  );

  return (
    <>
      <PageHeader title="Categories" action={newButton} />
      <section
        aria-label="Category list"
        className="flex flex-col gap-4 rounded-box bg-base-100 p-5 sm:p-6"
      >
        {arrangement.error && <ErrorNotice error={arrangement.error} />}
        {categories ? (
          categories.length > 0 ? (
            <DataTable
              isCompact
              items={categories}
              getKey={({ id }) => id}
              columns={[
                { title: 'Name', render: renderName },
                { title: 'Web address', render: ({ slug }) => slug },
                { title: 'Visibility', render: renderVisibility },
                ...(canEdit
                  ? [
                      { title: 'Order', render: renderOrder },
                      { title: 'Actions', align: 'right' as const, render: renderDelete },
                    ]
                  : []),
              ]}
              renderCard={(category) => (
                <>
                  <div className="flex items-center justify-between gap-3">
                    {renderName(category)}
                    {renderVisibility(category)}
                  </div>
                  {canEdit && (
                    <div className="flex justify-end">
                      {renderOrder(category)}
                      {renderDelete(category)}
                    </div>
                  )}
                </>
              )}
            />
          ) : (
            <EmptyState
              title="No categories yet"
              description="Products need a category. Create the first one, for example Vegetables."
              action={newButton}
            />
          )
        ) : error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <ListSkeleton label="Loading categories" />
        )}
      </section>

      {canEdit && (openId === NEW || openCategory) && (
        <CategoryPanel key={openId} category={openCategory} onClose={close} />
      )}
      {categoryToDelete && (
        <DeleteCategoryDialog
          category={categoryToDelete}
          onClose={() => setCategoryToDelete(undefined)}
        />
      )}
    </>
  );
}
