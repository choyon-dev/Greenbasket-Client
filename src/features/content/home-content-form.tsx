import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { Card } from '@/components/card';
import { TextareaField } from '@/components/form-fields';
import { FormFooter } from '@/components/form-footer';
import { ChosenProductsField } from './chosen-products-field';
import { HeroSlidesField } from './hero-slides-field';
import { useSaveHomeContent, type HomeContent } from './home-content-api';
import { homeFormSchema, toHomeInput, type HomeFormValues } from './home-form-schema';
import { SectionsField } from './sections-field';
import { TextItemsField } from './text-items-field';

/** There are this many places around the bag. */
const MAX_BAG_PRODUCTS = 8;
const MAX_FEATURED_PRODUCTS = 12;

export function HomeContentForm({ content }: { content: HomeContent }) {
  const form = useForm<HomeFormValues>({
    resolver: zodResolver(homeFormSchema),
    defaultValues: content,
  });
  const save = useSaveHomeContent((saved) => form.reset(saved));

  return (
    <FormProvider {...form}>
      <form
        noValidate
        className="flex max-w-3xl flex-col gap-6"
        onSubmit={(event) =>
          void form.handleSubmit((values) => save.mutate(toHomeInput(values)))(event)
        }
      >
        <Card title="Top of the page" description="The first thing that visitors see.">
          <HeroSlidesField />
        </Card>
        <Card
          title="Groceries around the bag"
          description="Visitors tap them to fill the bag at the top of the page. Products look best with a picture without background."
        >
          <Controller
            control={form.control}
            name="bagProducts"
            render={({ field }) => (
              <ChosenProductsField
                label="Groceries around the bag"
                searchLabel="Search a product for the bag"
                max={MAX_BAG_PRODUCTS}
                emptyText="No product is chosen, so the featured products are used."
                products={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Card>
        <Card title="Sections" description="A section without content does not appear.">
          <SectionsField />
        </Card>
        <Card title="Featured products">
          <Controller
            control={form.control}
            name="featuredProducts"
            render={({ field }) => (
              <ChosenProductsField
                label="Featured products"
                searchLabel="Search a featured product"
                max={MAX_FEATURED_PRODUCTS}
                emptyText="No product is chosen, so the home page shows the newest ones."
                products={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Card>
        <Card title="How ordering works">
          <TextItemsField name="orderSteps" itemName="step" />
        </Card>
        <Card title="Reasons to shop" description="Promise only what the store really does.">
          <TextItemsField name="benefits" itemName="reason" />
        </Card>
        <Card
          title="Questions for the assistant"
          description="Visitors can send these examples with one tap. They appear when the shopping assistant is connected."
        >
          <Controller
            control={form.control}
            name="assistantQuestions"
            render={({ field, fieldState }) => (
              <TextareaField
                label="Questions"
                hint="One per line, 2 to 6 questions."
                rows={5}
                error={fieldState.error?.message}
                value={field.value.join('\n')}
                onChange={(event) => field.onChange(event.target.value.split('\n'))}
              />
            )}
          />
        </Card>
        <FormFooter
          submitLabel="Save home page"
          pendingLabel="Saving…"
          isPending={save.isPending}
          error={save.error}
          successMessage={save.isSuccess && !form.formState.isDirty && 'Home page saved'}
        />
      </form>
    </FormProvider>
  );
}
