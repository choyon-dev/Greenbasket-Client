import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FormField, SelectField, TextareaField, ToggleField } from '@/components/form-fields';
import { emptyToNull } from '@/lib/form-schemas';
import {
  LANGUAGES,
  PROVIDERS,
  TONES,
  useSaveAssistantSettings,
  type AssistantSettings,
  type AssistantSettingsInput,
} from './assistant-settings-api';
import { TryAssistant } from './try-assistant';

const MAX_FAQS = 20;
const MAX_NOTES = 2000;

const optionalText = (max: number) => emptyToNull(z.string().trim().max(max));

const formSchema = z.object({
  isEnabled: z.boolean(),
  name: optionalText(40),
  greeting: optionalText(300),
  notes: optionalText(MAX_NOTES),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(3, 'Write the question.').max(200),
        answer: z.string().trim().min(1, 'Write the answer.').max(600),
      }),
    )
    .max(MAX_FAQS),
  tone: z.enum(['friendly', 'brief']),
  language: z.enum(['auto', 'en', 'bn']),
  provider: z.enum(['openrouter', 'anthropic']),
  usesFallback: z.boolean(),
});

type FormInput = z.input<typeof formSchema>;
type FormValues = z.output<typeof formSchema>;

function getDefaults(settings: AssistantSettings): FormInput {
  return {
    isEnabled: settings.isEnabled,
    name: settings.name ?? '',
    greeting: settings.greeting ?? '',
    notes: settings.notes ?? '',
    faqs: settings.faqs,
    tone: settings.tone,
    language: settings.language,
    provider: settings.provider,
    usesFallback: settings.usesFallback,
  };
}

/** The values on the screen, as the server takes them, for a try before saving. */
function toInput(values: FormInput): AssistantSettingsInput | null {
  const result = formSchema.safeParse(values);
  return result.success ? result.data : null;
}

export function AssistantSettingsForm({ settings }: { settings: AssistantSettings }) {
  const { register, control, handleSubmit, reset, formState, getValues } = useForm<
    FormInput,
    unknown,
    FormValues
  >({ resolver: zodResolver(formSchema), defaultValues: getDefaults(settings) });
  const { errors, isDirty } = formState;
  const faqs = useFieldArray({ control, name: 'faqs' });
  const save = useSaveAssistantSettings((saved) => reset(getDefaults(saved)));
  const notesLength = useWatch({ control, name: 'notes' })?.length ?? 0;
  const connected = new Set<string>(settings.connectedProviders);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start">
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => void handleSubmit((values) => save.mutate(values))(event)}
      >
        {!settings.isModelConnected && (
          <p className="rounded-box bg-tint-peach px-4 py-3">
            The assistant needs an AI model.{' '}
            <Link to="/admin/integrations?open=anthropic" className="link font-medium">
              Connect Claude
            </Link>{' '}
            or{' '}
            <Link to="/admin/integrations?open=openrouter" className="link font-medium">
              OpenRouter
            </Link>{' '}
            under Integrations. You can prepare everything here first.
          </p>
        )}

        <Card
          title="AI model"
          description="The chat in the shop and in customer accounts answers with this provider."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              label="Answers come from"
              hint="Only connected providers can be chosen."
              error={errors.provider?.message}
              {...register('provider')}
            >
              {Object.entries(PROVIDERS).map(([value, label]) => {
                const isConnected = connected.has(value);
                return (
                  <option key={value} value={value} disabled={!isConnected}>
                    {isConnected ? label : `${label} (not connected)`}
                  </option>
                );
              })}
            </SelectField>
            <ToggleField
              label="If it fails, the other one answers"
              hint={
                connected.size > 1
                  ? 'Used when the provider is busy, out of credit or down.'
                  : 'Needs both providers connected.'
              }
              {...register('usesFallback')}
            />
          </div>
          <p className="mt-4 text-sm text-base-content/75">
            Keys and models are set under{' '}
            <Link to="/admin/integrations?open=anthropic" className="link">
              Integrations
            </Link>
            .
          </p>
        </Card>

        <Card
          title="In the shop"
          description="It already knows your products, prices, offers, delivery, payment, opening hours, contact and pages from the store settings."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <ToggleField
                label="Show the assistant"
                hint="Off hides the chat for everybody. The keys stay saved."
                {...register('isEnabled')}
              />
            </div>
            <FormField
              label="Name"
              hint="Shown at the top of the chat. Empty for “Shopping assistant”."
              placeholder="Shopping assistant"
              error={errors.name?.message}
              {...register('name')}
            />
            <SelectField label="Tone" error={errors.tone?.message} {...register('tone')}>
              {Object.entries(TONES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            <TextareaField
              label="Greeting"
              hint="The first thing customers read in the chat."
              placeholder="Hi! Ask me for a recipe, a shopping list or about delivery."
              error={errors.greeting?.message}
              {...register('greeting')}
            />
            <SelectField
              label="Answers in"
              error={errors.language?.message}
              {...register('language')}
            >
              {Object.entries(LANGUAGES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
          </div>
          <p className="mt-4 text-sm text-base-content/75">
            The questions to start with are set with the home page, under{' '}
            <Link to="/admin/content" className="link">
              Content
            </Link>
            .
          </p>
        </Card>

        <Card
          title="Notes for the assistant"
          description="Facts that are not in the store settings. It treats them as true, but they cannot change its safety rules. Do not put personal details here."
        >
          <TextareaField
            label="Notes"
            rows={6}
            hint={`${notesLength} of ${MAX_NOTES} characters.`}
            placeholder={
              'Fish is cleaned and cut for free.\nOrders before Eid close two days early.\nWe pack fruit in paper bags, not plastic.'
            }
            error={errors.notes?.message}
            {...register('notes')}
          />
        </Card>

        <Card
          title="Questions and answers"
          description="Fixed answers that the assistant uses when a customer asks something like them."
          action={
            <button
              type="button"
              className="btn btn-sm"
              disabled={faqs.fields.length >= MAX_FAQS}
              onClick={() => faqs.append({ question: '', answer: '' })}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add
            </button>
          }
        >
          {faqs.fields.length === 0 ? (
            <p className="text-base-content/75">
              None yet. Add your return policy, bulk orders or anything customers often ask.
            </p>
          ) : (
            <ol className="flex flex-col gap-4">
              {faqs.fields.map((field, index) => (
                <li key={field.id} className="flex flex-col gap-3 rounded-field bg-base-200 p-4">
                  <FormField
                    label={`Question ${index + 1}`}
                    error={errors.faqs?.[index]?.question?.message}
                    {...register(`faqs.${index}.question`)}
                  />
                  <TextareaField
                    label={`Answer ${index + 1}`}
                    error={errors.faqs?.[index]?.answer?.message}
                    {...register(`faqs.${index}.answer`)}
                  />
                  <button
                    type="button"
                    className="btn self-start btn-ghost btn-sm"
                    onClick={() => faqs.remove(index)}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Remove question {index + 1}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <FormFooter
          submitLabel="Save assistant"
          pendingLabel="Saving…"
          isPending={save.isPending}
          error={save.error}
          successMessage={save.isSuccess && !isDirty && 'Assistant saved'}
        />
      </form>

      <TryAssistant
        isAvailable={settings.isModelConnected}
        getSettings={() => toInput(getValues())}
      />
    </div>
  );
}
