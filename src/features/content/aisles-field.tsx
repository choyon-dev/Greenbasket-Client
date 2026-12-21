import { Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { FormField } from '@/components/form-fields';
import { OrderButtons } from '@/components/order-buttons';
import { useAdminCategories } from '@/features/categories/categories-api';
import { getTreeLabel, sortAsTree } from '@/features/catalogue/category-tree';
import { ChosenProductsField } from './chosen-products-field';
import type { HomeFormValues } from './home-form-schema';

/** The server allows the same number. */
const MAX_AISLES = 8;

/** The aisle in its colour, with the word as it is now. */
function AislePreview({ index }: { index: number }) {
  const { control } = useFormContext<HomeFormValues>();
  const aisle = useWatch({ control, name: `aisles.${index}` });

  return (
    <div
      aria-hidden="true"
      data-aisle={aisle.category.colour}
      className="relative grid h-32 surface-aisle place-items-center overflow-hidden rounded-box"
    >
      <p className="font-title text-6xl leading-none font-black whitespace-nowrap text-(--aisle-word) uppercase">
        {aisle.heading.trim() || aisle.category.name}
      </p>
      {aisle.product?.imageUrl && (
        <img
          src={aisle.product.imageUrl}
          alt=""
          className="absolute inset-x-0 top-5 mx-auto size-24 object-contain"
        />
      )}
    </div>
  );
}

/** The coloured aisles at the top of the home page. */
export function AislesField() {
  const { control, register, formState } = useFormContext<HomeFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'aisles' });
  const { data: categories = [] } = useAdminCategories();
  const errors = formState.errors.aisles;
  const unused = categories.filter(({ id }) => !fields.some(({ category }) => category.id === id));

  return (
    <div className="flex flex-col gap-6">
      {fields.length === 0 && (
        <p>No aisle is arranged, so the shop shows every category with a product in stock.</p>
      )}
      {fields.map((field, index) => {
        const { id, name, isActive } = field.category;
        return (
          <fieldset
            key={field.id}
            className="flex flex-col gap-5 rounded-box border border-base-300 p-4 sm:p-5"
          >
            <legend className="sr-only">Aisle {name}</legend>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p aria-hidden="true" className="font-semibold">
                  {name}
                </p>
                {!isActive && (
                  <p className="text-sm text-base-content/75">
                    Hidden now, because the category is hidden
                  </p>
                )}
              </div>
              <div className="flex">
                <OrderButtons name={name} index={index} count={fields.length} onMove={move} />
                <button
                  type="button"
                  aria-label={`Remove aisle ${name}`}
                  className="btn btn-circle btn-ghost"
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden="true" className="size-5" />
                </button>
              </div>
            </div>
            <AislePreview index={index} />
            <div className="grid gap-5 sm:grid-cols-[14rem_1fr]">
              <FormField
                label="Large word (optional)"
                placeholder={name}
                hint="Up to 20 letters. Short words look best."
                error={errors?.[index]?.heading?.message}
                {...register(`aisles.${index}.heading`)}
              />
              <FormField
                label="Text (optional)"
                hint="One short sentence about the large product."
                error={errors?.[index]?.text?.message}
                {...register(`aisles.${index}.text`)}
              />
            </div>
            <Controller
              control={control}
              name={`aisles.${index}.product`}
              render={({ field: product }) => (
                <ChosenProductsField
                  label={`Large product of ${name}`}
                  searchLabel={`Search the large product of ${name}`}
                  max={1}
                  categoryId={id}
                  emptyText="No large product is chosen, so the shop takes one that is in stock. A picture without background looks best."
                  products={product.value ? [product.value] : []}
                  onChange={([chosen]) => product.onChange(chosen ?? null)}
                />
              )}
            />
          </fieldset>
        );
      })}
      {unused.length > 0 && fields.length < MAX_AISLES && (
        <select
          aria-label="Add an aisle"
          className="select self-start"
          value=""
          onChange={(event) => {
            const category = unused.find(({ id }) => id === event.target.value);
            if (!category) return;
            const { id, name, colour, isActive } = category;
            append({
              category: { id, name, colour, isActive },
              product: null,
              heading: '',
              text: '',
            });
          }}
        >
          <option value="">Add an aisle…</option>
          {sortAsTree(unused).map((category) => (
            <option key={category.id} value={category.id}>
              {getTreeLabel(category, categories)}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
