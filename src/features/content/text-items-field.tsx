import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { FormField } from '@/components/form-fields';
import { OrderButtons } from '@/components/order-buttons';
import type { HomeFormValues } from './home-form-schema';

const MIN_ITEMS = 2;
const MAX_ITEMS = 6;

interface TextItemsFieldProps {
  name: 'benefits' | 'orderSteps';
  /** For example "step". */
  itemName: string;
}

/** A short list of titles with a sentence each. */
export function TextItemsField({ name, itemName }: TextItemsFieldProps) {
  const { control, register, formState } = useFormContext<HomeFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name });
  const errors = formState.errors[name];

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-col gap-5">
        {fields.map((field, index) => (
          <li key={field.id} className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="grid flex-1 gap-3 sm:grid-cols-[14rem_1fr]">
              <FormField
                label={`Title of ${itemName} ${index + 1}`}
                error={errors?.[index]?.title?.message}
                {...register(`${name}.${index}.title`)}
              />
              <FormField
                label={`Text of ${itemName} ${index + 1}`}
                error={errors?.[index]?.text?.message}
                {...register(`${name}.${index}.text`)}
              />
            </div>
            <div className="flex sm:mt-7.5">
              <OrderButtons
                name={`${itemName} ${index + 1}`}
                index={index}
                count={fields.length}
                onMove={move}
              />
              <button
                type="button"
                aria-label={`Remove ${itemName} ${index + 1}`}
                className="btn btn-circle btn-ghost"
                disabled={fields.length <= MIN_ITEMS}
                onClick={() => remove(index)}
              >
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {fields.length < MAX_ITEMS && (
        <button
          type="button"
          className="btn self-start"
          onClick={() => append({ title: '', text: '' })}
        >
          <Plus aria-hidden="true" className="size-5" />
          Add {itemName}
        </button>
      )}
    </div>
  );
}
