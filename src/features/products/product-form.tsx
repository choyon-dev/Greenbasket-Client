import { zodResolver } from '@hookform/resolvers/zod';
import { Eye } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import {
  FormField,
  SelectField,
  TakaField,
  TextareaField,
  ToggleField,
} from '@/components/form-fields';
import { RichTextField } from '@/components/rich-text-field';
import { Sheet } from '@/components/sheet';
import { useAdminCategories } from '@/features/categories/categories-api';
import { getTreeLabel, sortAsTree } from '@/features/catalogue/category-tree';
import { SingleImageField } from '@/features/uploads/image-picker';
import { useCan } from '@/features/session/permissions';
import { showServerErrors } from '@/lib/server-errors';
import {
  getFormDefaults,
  MAX_SHORT_DESCRIPTION_LENGTH,
  productFormSchema,
  toRequestBody,
  type ProductFormInput,
  type ProductFormValues,
} from './product-form-schema';
import { ProductImagesField } from './product-images-field';
import { ProductPreview } from './product-preview';
import { useSaveProduct, type AdminProduct } from './products-api';

interface ProductFormProps {
  /** Undefined for a new product. */
  product?: AdminProduct;
  onSaved?: (product: AdminProduct) => void;
  /** Cards under the preview, such as the stock of a saved product. */
  aside?: ReactNode;
}

const SERVER_FIELDS = [
  'name',
  'slug',
  'sku',
  'unit',
  'categoryId',
  'regularPrice',
  'sellingPrice',
  'offerFrom',
  'offerUntil',
] as const;

export function ProductForm({ product, onSaved, aside }: ProductFormProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const can = useCan();
  const canEdit = can('catalogue.edit');
  const { data: categories } = useAdminCategories();
  const { register, control, handleSubmit, reset, setError, formState } = useForm<
    ProductFormInput,
    unknown,
    ProductFormValues
  >({
    resolver: zodResolver(productFormSchema),
    defaultValues: getFormDefaults(product),
  });
  const { errors, isDirty } = formState;
  const values = useWatch({ control }) as ProductFormInput;
  const preview = <ProductPreview values={values} savedStock={product?.stock} />;
  const save = useSaveProduct<ReturnType<typeof toRequestBody>>(product?.id, (saved) => {
    reset(getFormDefaults(saved));
    onSaved?.(saved);
  });

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_30rem]">
      <div className="flex min-w-0 flex-col gap-4">
        {/* Below the width of two columns, the preview opens on request. */}
        <button
          type="button"
          className="btn w-fit xl:hidden"
          onClick={() => setIsPreviewOpen(true)}
        >
          <Eye aria-hidden="true" className="size-5" />
          Preview
        </button>
        <form
          noValidate
          onSubmit={(event) =>
            void handleSubmit((values) =>
              save.mutate(toRequestBody(values, !product), {
                onError: (error) => showServerErrors(error, setError, SERVER_FIELDS),
              }),
            )(event)
          }
        >
          {/* People who may only look see the same page without working inputs. */}
          <fieldset disabled={!canEdit} className="flex flex-col gap-6">
            <Card title="Product">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FormField label="Name" error={errors.name?.message} {...register('name')} />
                </div>
                <div className="sm:col-span-2">
                  <TextareaField
                    label="Short description"
                    hint={`One or two sentences at the top of the product page. Search engines show it too. Up to ${MAX_SHORT_DESCRIPTION_LENGTH} characters.`}
                    rows={2}
                    maxLength={MAX_SHORT_DESCRIPTION_LENGTH}
                    error={errors.shortDescription?.message}
                    {...register('shortDescription')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                      <RichTextField
                        label="Description"
                        rows={5}
                        error={errors.description?.message}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
                <SelectField
                  // The options arrive later than the form, so the chosen value is applied again then.
                  key={categories ? 'loaded' : 'loading'}
                  label="Category"
                  error={errors.categoryId?.message}
                  {...register('categoryId')}
                >
                  <option value="">Choose a category</option>
                  {categories &&
                    sortAsTree(categories).map((category) => (
                      <option key={category.id} value={category.id}>
                        {getTreeLabel(category, categories)}
                        {category.isActive ? '' : ' (hidden)'}
                      </option>
                    ))}
                </SelectField>
                <FormField
                  label="Unit"
                  hint="What one piece in the cart is, for example 1 kg or 12 pieces."
                  error={errors.unit?.message}
                  {...register('unit')}
                />
                <FormField
                  label="SKU (optional)"
                  hint="Your own product number."
                  error={errors.sku?.message}
                  {...register('sku')}
                />
                <FormField
                  label="Web address"
                  hint={product ? 'Changing it breaks old links.' : 'Leave it empty to create it.'}
                  error={errors.slug?.message}
                  {...register('slug')}
                />
              </div>
              {categories?.length === 0 && (
                <p className="mt-4">
                  There is no category yet.{' '}
                  <Link to="/admin/categories?open=new" className="link">
                    Create one first
                  </Link>
                </p>
              )}
            </Card>

            <Card title="Price and stock">
              <div className="grid gap-5 sm:grid-cols-2">
                <TakaField
                  label="Regular price"
                  error={errors.regularPrice?.message}
                  {...register('regularPrice')}
                />
                <TakaField
                  label="Selling price"
                  hint="A lower price shows the product as an offer."
                  error={errors.sellingPrice?.message}
                  {...register('sellingPrice')}
                />
                <FormField
                  type="date"
                  label="Offer starts (optional)"
                  hint="Before this day, customers pay the regular price."
                  error={errors.offerFrom?.message}
                  {...register('offerFrom')}
                />
                <FormField
                  type="date"
                  label="Last day of the offer (optional)"
                  hint="From the next day, customers pay the regular price again."
                  error={errors.offerUntil?.message}
                  {...register('offerUntil')}
                />
                {!product && can('stock.edit') && (
                  <FormField
                    label="Stock"
                    inputMode="numeric"
                    error={errors.stock?.message}
                    {...register('stock')}
                  />
                )}
                <FormField
                  label="Low stock from"
                  inputMode="numeric"
                  hint={
                    product ? undefined : 'Leave it empty to use the value from the store settings.'
                  }
                  error={errors.lowStockThreshold?.message}
                  {...register('lowStockThreshold')}
                />
              </div>
            </Card>

            <Card title="Images" description="The first image is shown in lists.">
              <Controller
                control={control}
                name="images"
                render={({ field }) => (
                  <ProductImagesField images={field.value} onChange={field.onChange} />
                )}
              />
              <div className="mt-6 border-t border-base-300 pt-6">
                <Controller
                  control={control}
                  name="cutoutUrl"
                  render={({ field }) => (
                    <SingleImageField
                      label="Picture without background (optional)"
                      hint="Used where groceries lie around the bag. Choose a PNG or WebP in which only the product is visible."
                      pickLabel="Choose a picture without background"
                      surface="bg-neutral"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </Card>

            <Card title="Visibility">
              <div className="flex flex-col gap-5">
                <ToggleField
                  label="Published"
                  hint="Off means draft: only you can see the product."
                  {...register('isPublished')}
                />
                <ToggleField
                  label="For sale"
                  hint="Switch this off to take a product out of the shop for a while."
                  {...register('isActive')}
                />
              </div>
            </Card>

            {canEdit && (
              <FormFooter
                submitLabel={product ? 'Save product' : 'Create product'}
                pendingLabel="Saving…"
                isPending={save.isPending}
                error={save.error}
                successMessage={save.isSuccess && !isDirty && 'Product saved'}
              />
            )}
          </fieldset>
        </form>
      </div>
      {/* As tall as the form, so the preview can stay in view while the form scrolls. */}
      <div className="flex flex-col gap-6 self-stretch">
        <div className={`hidden xl:block ${aside ? '' : 'xl:sticky xl:top-6'}`}>{preview}</div>
        {aside}
      </div>
      {isPreviewOpen && (
        <Sheet title="Preview" onClose={() => setIsPreviewOpen(false)}>
          <div className="px-5 pb-6">
            <ProductPreview values={values} savedStock={product?.stock} isInSheet />
          </div>
        </Sheet>
      )}
    </div>
  );
}
