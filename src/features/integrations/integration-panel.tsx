import { useState, type FormEvent } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { FormField } from '@/components/form-fields';
import { SidePanel } from '@/components/side-panel';
import { ApiError } from '@/lib/api-client';
import { formatCount } from '@/lib/format';
import { ModelPicker } from './model-picker';
import {
  useRemoveIntegration,
  useSaveIntegration,
  type Integration,
  type IntegrationField,
} from './integrations-api';

interface IntegrationPanelProps {
  integration: Integration;
  webhookUrl: string;
  googleRedirectUrl: string;
  onClose: () => void;
}

function getFieldErrors(error: Error | null): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  return Object.fromEntries(error.details.map(({ field, message }) => [field, message]));
}

/** A secret is never shown again, so its input starts empty and keeps the old value. */
function getStartValue({ kind, value, defaultValue }: IntegrationField): string {
  return kind === 'secret' ? '' : (value ?? defaultValue ?? '');
}

/** The fields come from the server, so that a new service needs no change here. */
export function IntegrationPanel({
  integration,
  webhookUrl,
  googleRedirectUrl,
  onClose,
}: IntegrationPanelProps) {
  const { name, title, fields, status, openPayments } = integration;
  const [values, setValues] = useState<Record<string, string>>({});
  const [password, setPassword] = useState('');
  const [acceptsOpenPayments, setAcceptsOpenPayments] = useState(false);
  const save = useSaveIntegration(name, onClose);
  const remove = useRemoveIntegration(name, onClose);

  const error = save.error ?? remove.error;
  const fieldErrors = getFieldErrors(error);
  const isPending = save.isPending || remove.isPending;
  const needsWebhook = fields.some((field) => field.name.includes('WEBHOOK'));
  const needsRedirect = name === 'google';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    remove.reset();
    const changes = fields.flatMap((field): [string, string | null][] => {
      // A suggested value that was never saved is sent as if it had been typed.
      const suggested = field.value === null ? field.defaultValue : undefined;
      const text = (values[field.name] ?? suggested)?.trim();
      if (text === undefined || (text === getStartValue(field) && !suggested)) return [];
      return [[field.name, text === '' ? null : text]];
    });
    save.mutate({ values: Object.fromEntries(changes), password, acceptsOpenPayments });
  }

  return (
    <SidePanel title={title} onClose={onClose}>
      <form noValidate autoComplete="off" className="flex flex-col gap-6" onSubmit={handleSubmit}>
        <p>
          <a href={integration.helpUrl} target="_blank" rel="noreferrer" className="link">
            Get the keys at {title}
          </a>
        </p>

        {fields.map((field) => {
          const isSecret = field.kind === 'secret';
          const common = {
            label: field.isRequired ? field.label : `${field.label} (optional)`,
            error: fieldErrors[`values.${field.name}`] ?? fieldErrors[field.name],
            value: values[field.name] ?? getStartValue(field),
          };
          const change = (value: string) =>
            setValues((current) => ({ ...current, [field.name]: value }));

          if (field.kind === 'models') {
            const keyField = fields.find(({ kind }) => kind === 'secret');
            return (
              <ModelPicker
                key={field.name}
                provider={name}
                {...common}
                hint={field.hint}
                onChange={change}
                enteredKey={(keyField && values[keyField.name]?.trim()) || undefined}
                hasSavedKey={Boolean(keyField?.value)}
              />
            );
          }
          return (
            <FormField
              key={field.name}
              {...common}
              type={isSecret ? 'password' : 'text'}
              // Browsers must not offer to save a key as the password of this site.
              autoComplete={isSecret ? 'new-password' : 'off'}
              spellCheck={false}
              placeholder={isSecret && field.value ? `Saved: ${field.value}` : undefined}
              hint={
                isSecret && field.value
                  ? `${field.hint} Leave it empty to keep the saved one.`
                  : field.hint
              }
              onChange={(event) => change(event.target.value)}
            />
          );
        })}

        {needsWebhook && (
          <p className="rounded-field bg-base-200 px-4 py-3">
            For the live site, add this address as a webhook at {title}:{' '}
            <span className="font-medium break-all">{webhookUrl}</span>
          </p>
        )}

        {needsRedirect && (
          <p className="rounded-field bg-base-200 px-4 py-3">
            At Google, add this address under &quot;Authorized redirect URIs&quot; of the client:{' '}
            <span className="font-medium break-all">{googleRedirectUrl}</span>
          </p>
        )}

        {openPayments > 0 && (
          <label className="flex items-start gap-3 rounded-field bg-tint-butter px-4 py-3">
            <input
              type="checkbox"
              className="checkbox mt-0.5"
              checked={acceptsOpenPayments}
              onChange={(event) => setAcceptsOpenPayments(event.target.checked)}
            />
            <span>
              {formatCount(openPayments, 'payment or refund', 'payments or refunds')} still open.
              Keys of another account cannot finish them. Change the account anyway.
            </span>
          </label>
        )}

        <div className="border-t border-base-300 pt-6">
          <FormField
            label="Your password"
            type="password"
            autoComplete="current-password"
            hint="Asked for every change, to protect the keys."
            error={fieldErrors.password}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error && <ErrorNotice error={error} />}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-primary" disabled={isPending || !password}>
            {save.isPending ? 'Checking the keys…' : 'Check and save'}
          </button>
          {(status === 'dashboard' || status === 'unreadable') && (
            <button
              type="button"
              className="btn"
              disabled={isPending || !password}
              onClick={() => {
                save.reset();
                remove.mutate({ password, acceptsOpenPayments });
              }}
            >
              {remove.isPending ? 'Removing…' : 'Remove keys'}
            </button>
          )}
        </div>
      </form>
    </SidePanel>
  );
}
