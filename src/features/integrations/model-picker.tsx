import { ArrowUp, X } from 'lucide-react';
import { useDeferredValue, useId, useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { formatCount } from '@/lib/format';
import { useLoadModels, type SelectableModel } from './integrations-api';

interface ModelPickerProps {
  /** The integration whose models are listed. */
  provider: string;
  label: string;
  hint: string;
  error?: string;
  /** Names separated by commas, as the server stores them. */
  value: string;
  onChange: (value: string) => void;
  /** The key in the form. Undefined means that the saved key is used. */
  enteredKey: string | undefined;
  hasSavedKey: boolean;
}

const priceFormat = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' });

function describePrice({ isFree, costPerThousandQuestions: cost }: SelectableModel): string {
  if (isFree) return 'Free, with a daily limit';
  if (cost === null) return 'Price depends on the question';
  return `About ${cost < 0.01 ? 'less than $0.01' : priceFormat.format(cost)} for 1,000 questions`;
}

function matchesSearch({ id, name }: SelectableModel, search: string): boolean {
  const text = `${id} ${name}`.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

/** The order matters: the first model answers, and the others step in when it fails. */
function ChosenModels({
  ids,
  names,
  onChange,
}: {
  ids: string[];
  names: Map<string, string>;
  onChange: (ids: string[]) => void;
}) {
  if (ids.length === 0) return <p>No model chosen yet.</p>;
  return (
    <ol className="flex flex-col gap-2">
      {ids.map((id, index) => {
        const name = names.get(id) ?? id;
        return (
          <li
            key={id}
            className="flex items-center gap-2 rounded-field bg-tint-mint py-1.5 pr-1.5 pl-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium break-words">{name}</p>
              <p className="text-sm">
                {index === 0 ? 'Answers first' : `If number ${index} fails`}
              </p>
            </div>
            {index > 0 && (
              <button
                type="button"
                aria-label={`Move ${name} up`}
                className="btn btn-circle btn-ghost btn-sm"
                onClick={() => onChange(ids.toSpliced(index, 1).toSpliced(index - 1, 0, id))}
              >
                <ArrowUp aria-hidden="true" className="size-4" />
              </button>
            )}
            <button
              type="button"
              aria-label={`Remove ${name}`}
              className="btn btn-circle btn-ghost btn-sm"
              onClick={() => onChange(ids.filter((other) => other !== id))}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function ModelPicker({
  provider,
  label,
  hint,
  error,
  value,
  onChange,
  enteredKey,
  hasSavedKey,
}: ModelPickerProps) {
  const load = useLoadModels(provider);
  const labelId = useId();
  const [search, setSearch] = useState('');
  const [isFreeOnly, setIsFreeOnly] = useState(false);
  // Typing stays quick, although the list has several hundred entries.
  const deferredSearch = useDeferredValue(search.trim());

  const chosenIds = value
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const setChosenIds = (ids: string[]) => onChange(ids.join(','));

  const models = load.data?.models ?? [];
  const maxModels = load.data?.maxModels ?? 0;
  const visibleModels = models.filter(
    (model) => (!isFreeOnly || model.isFree) && matchesSearch(model, deferredSearch),
  );

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-3">
      <div>
        <p id={labelId} className="font-medium">
          {label}
        </p>
        <p className="text-sm text-base-content/75">{hint}</p>
      </div>
      <ChosenModels
        ids={chosenIds}
        names={new Map(models.map(({ id, name }) => [id, name]))}
        onChange={setChosenIds}
      />
      {error && <p className="text-sm font-medium text-error">{error}</p>}

      <button
        type="button"
        className="btn self-start"
        disabled={load.isPending || (!enteredKey && !hasSavedKey)}
        onClick={() => load.mutate(enteredKey)}
      >
        {load.isPending ? 'Testing the key…' : 'Test key and show models'}
      </button>
      {load.error && <ErrorNotice error={load.error} />}

      {load.data && (
        <div className="flex flex-col gap-3 rounded-box border border-base-300 p-4">
          <p role="status" className="font-medium text-success">
            The key works. {formatCount(visibleModels.length, 'model')} to choose from.
          </p>
          <input
            type="search"
            aria-label="Search models"
            placeholder={`Search, for example ${provider === 'anthropic' ? 'haiku' : 'gemini'}`}
            className="input w-full"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              // Enter would send the whole form.
              if (event.key === 'Enter') event.preventDefault();
            }}
          />
          {models.some(({ isFree }) => isFree) && (
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                className="checkbox"
                checked={isFreeOnly}
                onChange={(event) => setIsFreeOnly(event.target.checked)}
              />
              Free models only
            </label>
          )}
          {visibleModels.length > 0 ? (
            <ul className="flex max-h-80 flex-col overflow-y-auto" aria-label="Models">
              {visibleModels.map((model) => {
                const isChosen = chosenIds.includes(model.id);
                return (
                  <li key={model.id} className="border-b border-base-300 last:border-0">
                    <label className="flex items-start gap-3 py-2.5 pr-2">
                      <input
                        type="checkbox"
                        className="checkbox mt-0.5"
                        checked={isChosen}
                        disabled={!isChosen && chosenIds.length >= maxModels}
                        onChange={() =>
                          setChosenIds(
                            isChosen
                              ? chosenIds.filter((id) => id !== model.id)
                              : [...chosenIds, model.id],
                          )
                        }
                      />
                      <span className="min-w-0">
                        <span className="block font-medium break-words">{model.name}</span>
                        <span className="block text-sm break-all text-base-content/75">
                          {model.id}
                        </span>
                        <span className="block text-sm">{describePrice(model)}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>No model fits. Try another word.</p>
          )}
          {chosenIds.length >= maxModels && (
            <p className="text-sm">{maxModels} models are chosen. Remove one to choose another.</p>
          )}
        </div>
      )}
    </div>
  );
}
