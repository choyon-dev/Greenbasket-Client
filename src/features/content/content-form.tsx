import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FormField, TextareaField, ToggleField } from '@/components/form-fields';
import { RichTextField } from '@/components/rich-text-field';
import { SingleImageField } from '@/features/uploads/image-picker';
import { fromDhakaInput, toDhakaInput } from '@/lib/dhaka-input';
import { emptyToNull } from '@/lib/form-schemas';
import { showServerErrors } from '@/lib/server-errors';
import { optionalSlugSchema } from '@/lib/slug-schema';
import { useSaveContent, type Content, type ContentKind } from './pages-api';

const contentFormSchema = z.object({
  title: z.string().trim().min(2, 'Enter at least 2 characters.').max(120),
  slug: optionalSlugSchema,
  body: z.string().trim().min(1, 'Write a text.').max(20_000),
  isPublished: z.boolean(),
  showInFooter: z.boolean(),
  excerpt: emptyToNull(z.string().max(300, 'Use at most 300 characters.')),
  coverImageUrl: z.string().nullable(),
  publishedAt: emptyToNull(z.string()),
});

type FormInput = z.input<typeof contentFormSchema>;
type FormValues = z.output<typeof contentFormSchema>;

function getDefaults(content?: Content): FormInput {
  return {
    title: content?.title ?? '',
    slug: content?.slug ?? '',
    body: content?.body ?? '',
    isPublished: content?.isPublished ?? false,
    showInFooter: content?.showInFooter ?? true,
    excerpt: content?.excerpt ?? '',
    coverImageUrl: content?.coverImageUrl ?? null,
    publishedAt: content?.publishedAt ? toDhakaInput(content.publishedAt) : '',
  };
}

/** Pages and posts share most fields. The server refuses the fields of the other kind. */
function toRequestBody(kind: ContentKind, values: FormValues) {
  const { showInFooter, excerpt, coverImageUrl, publishedAt, ...shared } = values;
  return kind === 'pages'
    ? { ...shared, showInFooter }
    : {
        ...shared,
        excerpt,
        coverImageUrl,
        publishedAt: publishedAt && fromDhakaInput(publishedAt),
      };
}

interface ContentFormProps {
  kind: ContentKind;
  /** Undefined for something new. */
  content?: Content;
  onSaved?: (content: Content) => void;
}

export function ContentForm({ kind, content, onSaved }: ContentFormProps) {
  const name = kind === 'pages' ? 'page' : 'post';
  const { register, control, handleSubmit, reset, setError, formState } = useForm<
    FormInput,
    unknown,
    FormValues
  >({ resolver: zodResolver(contentFormSchema), defaultValues: getDefaults(content) });
  const { errors, isDirty } = formState;
  const save = useSaveContent<ReturnType<typeof toRequestBody>>(kind, content?.id, (saved) => {
    reset(getDefaults(saved));
    onSaved?.(saved);
  });

  return (
    <form
      noValidate
      className="flex max-w-3xl flex-col gap-6"
      onSubmit={(event) =>
        void handleSubmit((values) =>
          save.mutate(toRequestBody(kind, values), {
            onError: (error) => showServerErrors(error, setError, ['title', 'slug']),
          }),
        )(event)
      }
    >
      <Card title="Text">
        <div className="flex flex-col gap-5">
          <FormField label="Title" error={errors.title?.message} {...register('title')} />
          <Controller
            control={control}
            name="body"
            render={({ field }) => (
              <RichTextField
                label="Text"
                rows={16}
                error={errors.body?.message}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <FormField
            label="Web address"
            hint={content ? 'Changing it breaks old links.' : 'Leave it empty to create it.'}
            error={errors.slug?.message}
            {...register('slug')}
          />
        </div>
      </Card>

      {kind === 'posts' && (
        <Card title="In the list of posts">
          <div className="flex flex-col gap-5">
            <TextareaField
              label="Summary (optional)"
              rows={2}
              error={errors.excerpt?.message}
              {...register('excerpt')}
            />
            <Controller
              control={control}
              name="coverImageUrl"
              render={({ field }) => (
                <SingleImageField
                  label="Picture (optional)"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </Card>
      )}

      <Card title="Visibility">
        <div className="flex flex-col gap-5">
          <ToggleField
            label="Published"
            hint={`Off means draft: customers cannot see the ${name}.`}
            {...register('isPublished')}
          />
          {kind === 'pages' ? (
            <ToggleField
              label="Link in the footer"
              hint="Shows the page at the bottom of the shop."
              {...register('showInFooter')}
            />
          ) : (
            <FormField
              type="datetime-local"
              label="Appears from (optional)"
              hint="Time in Dhaka. A later time publishes the post by itself. Empty means now."
              error={errors.publishedAt?.message}
              {...register('publishedAt')}
            />
          )}
        </div>
      </Card>

      <FormFooter
        submitLabel={content ? `Save ${name}` : `Create ${name}`}
        pendingLabel="Saving…"
        isPending={save.isPending}
        error={save.error}
        successMessage={save.isSuccess && !isDirty && 'Saved'}
      />
    </form>
  );
}
