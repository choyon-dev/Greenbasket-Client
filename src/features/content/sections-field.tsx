import { useFieldArray, useFormContext } from 'react-hook-form';
import { OrderButtons } from '@/components/order-buttons';
import type { HomeSectionKey } from './home-content-api';
import type { HomeFormValues } from './home-form-schema';

const SECTION_NAMES: Record<HomeSectionKey, string> = {
  featured: 'Featured products',
  offers: 'Special offers',
  order_steps: 'How ordering works',
  benefits: 'Reasons to shop',
  reviews: 'Customer reviews',
  assistant: 'Shopping assistant',
};

/** Order, heading and visibility of everything below the top of the home page. */
export function SectionsField() {
  const { control, register, formState } = useFormContext<HomeFormValues>();
  const { fields, move } = useFieldArray({ control, name: 'sections' });
  const errors = formState.errors.sections;

  return (
    <ol className="flex flex-col">
      {fields.map((field, index) => {
        const name = SECTION_NAMES[field.key];
        const error = errors?.[index]?.heading?.message;
        return (
          <li
            key={field.id}
            className="flex flex-wrap items-center gap-3 border-b border-base-300 py-3 first:pt-0 last:border-0 last:pb-0"
          >
            <label className="flex w-52 items-center gap-3 font-medium">
              <input
                type="checkbox"
                role="switch"
                className="toggle toggle-primary"
                {...register(`sections.${index}.isVisible`)}
              />
              {name}
            </label>
            <div className="min-w-48 flex-1">
              <input
                aria-label={`Heading of ${name}`}
                aria-invalid={error ? true : undefined}
                className={`input w-full ${error ? 'input-error' : ''}`}
                {...register(`sections.${index}.heading`)}
              />
              {error && <p className="mt-1 text-sm font-medium text-error">{error}</p>}
            </div>
            <OrderButtons name={name} index={index} count={fields.length} onMove={move} />
          </li>
        );
      })}
    </ol>
  );
}
