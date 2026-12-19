import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import { FormField, TextareaField } from '@/components/form-fields';
import { OrderButtons } from '@/components/order-buttons';
import { SingleImageField } from '@/features/uploads/image-picker';
import type { HomeFormValues } from './home-form-schema';

const MAX_SLIDES = 3;
const NEW_SLIDE: HomeFormValues['heroSlides'][number] = {
  heading: '',
  text: '',
  imageUrl: null,
  imageAlt: '',
  buttonLabel: 'Shop now',
  link: '/shop',
};

export function HeroSlidesField() {
  const { control, register, formState } = useFormContext<HomeFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'heroSlides' });
  const errors = formState.errors.heroSlides;

  return (
    <div className="flex flex-col gap-6">
      {fields.map((field, index) => (
        <fieldset
          key={field.id}
          className="flex flex-col gap-5 rounded-box border border-base-300 p-4 sm:p-5"
        >
          <legend className="sr-only">Slide {index + 1}</legend>
          <div className="flex items-center justify-between gap-3">
            <p aria-hidden="true" className="font-semibold">
              Slide {index + 1}
            </p>
            {fields.length > 1 && (
              <div className="flex">
                <OrderButtons
                  name={`slide ${index + 1}`}
                  index={index}
                  count={fields.length}
                  onMove={move}
                />
                <button
                  type="button"
                  aria-label={`Remove slide ${index + 1}`}
                  className="btn btn-circle btn-ghost"
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden="true" className="size-5" />
                </button>
              </div>
            )}
          </div>
          <FormField
            label="Heading"
            error={errors?.[index]?.heading?.message}
            {...register(`heroSlides.${index}.heading`)}
          />
          <TextareaField
            label="Text (optional)"
            rows={2}
            error={errors?.[index]?.text?.message}
            {...register(`heroSlides.${index}.text`)}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Button"
              error={errors?.[index]?.buttonLabel?.message}
              {...register(`heroSlides.${index}.buttonLabel`)}
            />
            <FormField
              label="The button opens"
              hint="A page of this shop, for example /shop?category=rice."
              error={errors?.[index]?.link?.message}
              {...register(`heroSlides.${index}.link`)}
            />
          </div>
          <Controller
            control={control}
            name={`heroSlides.${index}.imageUrl`}
            render={({ field: image }) => (
              <SingleImageField
                label="Picture (optional)"
                value={image.value}
                onChange={image.onChange}
              />
            )}
          />
          <FormField
            label="What does the picture show?"
            hint="Read aloud to people who cannot see it."
            error={errors?.[index]?.imageAlt?.message}
            {...register(`heroSlides.${index}.imageAlt`)}
          />
        </fieldset>
      ))}
      {fields.length < MAX_SLIDES && (
        <button type="button" className="btn self-start" onClick={() => append(NEW_SLIDE)}>
          <Plus aria-hidden="true" className="size-5" />
          Add slide
        </button>
      )}
    </div>
  );
}
