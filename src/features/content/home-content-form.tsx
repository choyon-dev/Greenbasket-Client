import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FeaturedProductsField } from './featured-products-field';
import { HeroSlidesField } from './hero-slides-field';
import { useSaveHomeContent, type HomeContent } from './home-content-api';
import { homeFormSchema, toHomeInput, type HomeFormValues } from './home-form-schema';
import { SectionsField } from './sections-field';
import { TextItemsField } from './text-items-field';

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
        <Card title="Sections" description="A section without content does not appear.">
          <SectionsField />
        </Card>
        <Card title="Featured products">
          <Controller
            control={form.control}
            name="featuredProducts"
            render={({ field }) => (
              <FeaturedProductsField products={field.value} onChange={field.onChange} />
            )}
          />
        </Card>
        <Card title="How ordering works">
          <TextItemsField name="orderSteps" itemName="step" />
        </Card>
        <Card title="Reasons to shop" description="Promise only what the store really does.">
          <TextItemsField name="benefits" itemName="reason" />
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
