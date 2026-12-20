import { useFormContext } from 'react-hook-form';
import { FormField, ToggleField } from '@/components/form-fields';
import { SLIDE_SECONDS, type HomeFormValues } from './home-form-schema';

/** Whether the aisles follow each other without a tap, and how long each of them stays. */
export function AisleSlidesField() {
  const { register, formState } = useFormContext<HomeFormValues>();

  return (
    <div className="mb-6 grid items-start gap-5 sm:grid-cols-[1fr_14rem]">
      <ToggleField
        label="Slide automatically"
        hint="The next aisle follows on its own, until the visitor chooses one."
        {...register('aisleSlides.isAutomatic')}
      />
      <FormField
        label="Seconds for each aisle"
        hint={`From ${SLIDE_SECONDS.min} to ${SLIDE_SECONDS.max}.`}
        type="number"
        {...SLIDE_SECONDS}
        error={formState.errors.aisleSlides?.seconds?.message}
        {...register('aisleSlides.seconds', { valueAsNumber: true })}
      />
    </div>
  );
}
