import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { FormFooter } from '@/components/form-footer';
import { FormField, SelectField, TextareaField, ToggleField } from '@/components/form-fields';
import { SidePanel } from '@/components/side-panel';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import {
  getBranchHeight,
  getBranchIds,
  getCategoryPath,
  getTreeLabel,
  MAX_CATEGORY_DEPTH,
  sortAsTree,
} from '@/features/catalogue/category-tree';
import { ChosenProductsField } from '@/features/content/chosen-products-field';
import { SingleImageField } from '@/features/uploads/image-picker';
import { emptyToNull, nameSchema } from '@/lib/form-schemas';
import { showServerErrors } from '@/lib/server-errors';
import { optionalSlugSchema } from '@/lib/slug-schema';
import { useSaveCategory, type Category, type CategoryInput } from './categories-api';
import { ColourField } from './colour-field';

/** The same limits as the server. Search engines cut longer texts. */
const LIMITS = { description: 300, headline: 120, about: 2000, seoTitle: 70, seoDescription: 160 };
const MAX_PICKS = 4;
const TOP = '';

const maxText = (max: number) => emptyToNull(z.string().max(max, `Use at most ${max} characters.`));

const categoryFormSchema = z.object({
  name: nameSchema,
  slug: optionalSlugSchema,
  /** Empty for the top of the tree. */
  parentId: z.string(),
  isActive: z.boolean(),
  imageUrl: z.string().nullable(),
  isParentColour: z.boolean(),
  colour: aisleColourSchema.optional(),
  description: maxText(LIMITS.description),
  headline: maxText(LIMITS.headline),
  about: maxText(LIMITS.about),
  picks: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      unit: z.string(),
      imageUrl: z.string().nullable(),
      isVisible: z.boolean(),
    }),
  ),
  seoTitle: maxText(LIMITS.seoTitle),
  seoDescription: maxText(LIMITS.seoDescription),
});

type CategoryFormValues = z.output<typeof categoryFormSchema>;

function toInput({ parentId, isParentColour, colour, picks, ...rest }: CategoryFormValues) {
  const input: CategoryInput = {
    ...rest,
    parentId: parentId === TOP ? null : parentId,
    pickIds: picks.map(({ id }) => id),
  };
  // A shelf may wear the colour of its aisle. Without a choice, the shop chooses one.
  if (parentId !== TOP && isParentColour) input.colour = null;
  else if (colour) input.colour = colour;
  return input;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5 border-t border-base-300 pt-5 first:border-0 first:pt-0">
      <legend className="float-left mb-1 w-full text-lg font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

interface CategoryPanelProps {
  /** Undefined for a new category. */
  category?: Category;
  /** Every category, for the choice of the parent. */
  categories: Category[];
  onClose: () => void;
}

export function CategoryPanel({ category, categories, onClose }: CategoryPanelProps) {
  const { register, control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      parentId: category?.parentId ?? TOP,
      isActive: category?.isActive ?? true,
      imageUrl: category?.imageUrl ?? null,
      isParentColour: category ? category.ownColour === null : true,
      colour: category?.ownColour ?? undefined,
      description: category?.description ?? '',
      headline: category?.headline ?? '',
      about: category?.about ?? '',
      picks: category?.picks ?? [],
      seoTitle: category?.seoTitle ?? '',
      seoDescription: category?.seoDescription ?? '',
    },
  });
  const save = useSaveCategory(category?.id, onClose);
  const [parentId, isParentColour] = useWatch({ control, name: ['parentId', 'isParentColour'] });

  // A category cannot move into itself or its own branch, nor deeper than the tree allows.
  const branchIds = category ? getBranchIds(category.id, categories) : [];
  const height = category ? getBranchHeight(category.id, categories) : 1;
  const parents = sortAsTree(categories).filter(
    ({ id, depth }) => !branchIds.includes(id) && depth + height <= MAX_CATEGORY_DEPTH,
  );

  return (
    <SidePanel title={category ? 'Edit category' : 'New category'} onClose={onClose}>
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) =>
          void handleSubmit((values) =>
            save.mutate(toInput(values), {
              onError: (error) =>
                showServerErrors(error, setError, [
                  'name',
                  'slug',
                  'parentId',
                  'headline',
                  'about',
                  'seoTitle',
                  'seoDescription',
                ]),
            }),
          )(event)
        }
      >
        {category && (
          <a
            href={getCategoryPath(category.path)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1.5 font-semibold underline underline-offset-4"
          >
            View in the shop
            <ExternalLink aria-hidden="true" className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}

        <Section title="Place in the shop">
          <FormField label="Name" error={formState.errors.name?.message} {...register('name')} />
          <FormField
            label="Web address"
            hint="Part of the link to this category. Leave it empty to create it from the name."
            error={formState.errors.slug?.message}
            {...register('slug')}
          />
          <SelectField
            label="Inside"
            hint={`Categories go ${MAX_CATEGORY_DEPTH} levels deep. Everything inside this one moves along.`}
            error={formState.errors.parentId?.message}
            {...register('parentId')}
          >
            <option value={TOP}>Nothing: a main category</option>
            {parents.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {getTreeLabel(parent, categories)}
              </option>
            ))}
          </SelectField>
          <ToggleField
            label="Show in the shop"
            hint="When this is off, the category, everything inside it and all their products are hidden."
            {...register('isActive')}
          />
        </Section>

        <Section title="Look">
          <Controller
            control={control}
            name="imageUrl"
            render={({ field }) => (
              <SingleImageField
                label="Feature picture"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          {parentId !== TOP && (
            <ToggleField
              label="Same colour as the category above"
              hint="Switch it off to give this category its own colour."
              {...register('isParentColour')}
            />
          )}
          {(parentId === TOP || !isParentColour) && (
            <Controller
              control={control}
              name="colour"
              render={({ field }) => (
                <ColourField name={field.name} value={field.value} onChange={field.onChange} />
              )}
            />
          )}
        </Section>

        <Section title="Category page">
          <TextareaField
            label="Short text (optional)"
            hint="Under the name, at the top of the page and on the home page."
            error={formState.errors.description?.message}
            {...register('description')}
          />
          <FormField
            label="Headline (optional)"
            hint={`A line under the name, up to ${LIMITS.headline} characters.`}
            error={formState.errors.headline?.message}
            {...register('headline')}
          />
          <TextareaField
            label="About this category (optional)"
            hint="A longer text at the end of the page."
            error={formState.errors.about?.message}
            {...register('about')}
          />
          {category ? (
            <Controller
              control={control}
              name="picks"
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <p className="font-medium">Picks</p>
                  <ChosenProductsField
                    label="Picks"
                    searchLabel="Search a product of this category"
                    max={MAX_PICKS}
                    categoryIds={branchIds}
                    emptyText="No picks, so the page starts with the list of products."
                    products={field.value}
                    onChange={field.onChange}
                  />
                </div>
              )}
            />
          ) : (
            <p className="text-base-content/75">
              Save the category and add its products first. Then you can choose its picks here.
            </p>
          )}
        </Section>

        <Section title="Search engines">
          <FormField
            label="Search title (optional)"
            hint={`Up to ${LIMITS.seoTitle} characters. Without it, the name is used.`}
            error={formState.errors.seoTitle?.message}
            {...register('seoTitle')}
          />
          <TextareaField
            label="Search description (optional)"
            hint={`Up to ${LIMITS.seoDescription} characters. Without it, the short text is used.`}
            error={formState.errors.seoDescription?.message}
            {...register('seoDescription')}
          />
        </Section>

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
