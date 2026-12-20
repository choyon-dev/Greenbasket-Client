import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormFooter } from '@/components/form-footer';
import { FormField, TextareaField, ToggleField } from '@/components/form-fields';
import { SidePanel } from '@/components/side-panel';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import { SingleImageField } from '@/features/uploads/image-picker';
import { emptyToNull, nameSchema } from '@/lib/form-schemas';
import { showServerErrors } from '@/lib/server-errors';
import { optionalSlugSchema } from '@/lib/slug-schema';
import { useSaveCategory, type Category } from './categories-api';
import { ColourField } from './colour-field';

const categoryFormSchema = z.object({
  name: nameSchema,
  slug: optionalSlugSchema,
  description: emptyToNull(z.string().max(300, 'Use at most 300 characters.')),
  imageUrl: z.string().nullable(),
  colour: aisleColourSchema.optional(),
  isActive: z.boolean(),
});

interface CategoryPanelProps {
  /** Undefined for a new category. */
  category?: Category;
  onClose: () => void;
}

export function CategoryPanel({ category, onClose }: CategoryPanelProps) {
  const { register, control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      description: category?.description ?? '',
      imageUrl: category?.imageUrl ?? null,
      colour: category?.colour,
      isActive: category?.isActive ?? true,
    },
  });
  const save = useSaveCategory(category?.id, onClose);

  return (
    <SidePanel title={category ? 'Edit category' : 'New category'} onClose={onClose}>
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) =>
          void handleSubmit((values) =>
            save.mutate(values, {
              onError: (error) => showServerErrors(error, setError, ['name', 'slug']),
            }),
          )(event)
        }
      >
        <FormField label="Name" error={formState.errors.name?.message} {...register('name')} />
        <FormField
          label="Web address"
          hint="Part of the link to this category. Leave it empty to create it from the name."
          error={formState.errors.slug?.message}
          {...register('slug')}
        />
        <TextareaField
          label="Description (optional)"
          hint="Shown at the top of the category in the shop."
          error={formState.errors.description?.message}
          {...register('description')}
        />
        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <SingleImageField label="Image" value={field.value} onChange={field.onChange} />
          )}
        />
        <Controller
          control={control}
          name="colour"
          render={({ field }) => (
            <ColourField name={field.name} value={field.value} onChange={field.onChange} />
          )}
        />
        <ToggleField
          label="Show in the shop"
          hint="When this is off, the category and all its products are hidden."
          {...register('isActive')}
        />
        <FormFooter
          submitLabel="Save category"
          pendingLabel="Saving…"
          isPending={save.isPending}
          error={save.error}
        />
      </form>
    </SidePanel>
  );
}
