import { Card } from '@/components/card';
import { ErrorNotice } from '@/components/error-notice';
import { formatDateTime } from '@/lib/format';
import { useTestIntegration, type Integration } from './integrations-api';

const STATUS: Record<Integration['status'], { label: string; tint: string }> = {
  dashboard: { label: 'On', tint: 'bg-tint-mint' },
  environment: { label: 'On, from the server file', tint: 'bg-tint-sky' },
  unreadable: { label: 'Enter the keys again', tint: 'bg-tint-peach' },
  off: { label: 'Off', tint: 'bg-base-200' },
};

interface IntegrationCardProps {
  integration: Integration;
  canSave: boolean;
  onEdit: () => void;
}

export function IntegrationCard({ integration, canSave, onEdit }: IntegrationCardProps) {
  const { name, title, purpose, status, fields, updatedAt, updatedBy } = integration;
  const test = useTestIntegration(name);
  const { label, tint } = STATUS[status];
  const isOn = status === 'dashboard' || status === 'environment';

  return (
    <Card
      title={title}
      description={purpose}
      action={
        <span className={`rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap ${tint}`}>
          {label}
        </span>
      }
    >
      {isOn && (
        <dl className="mb-5 flex flex-col gap-2">
          {fields
            .filter(({ value }) => value !== null)
            .map((field) => (
              <div key={field.name} className="flex flex-wrap justify-between gap-x-4">
                <dt>{field.label}</dt>
                <dd className="font-medium break-all">{field.value?.replaceAll(',', ', ')}</dd>
              </div>
            ))}
        </dl>
      )}
      {updatedAt && (
        <p className="mb-5 text-sm text-base-content/75">
          Changed {formatDateTime(updatedAt)}
          {updatedBy && ` by ${updatedBy}`}
        </p>
      )}
      {test.error && (
        <div className="mb-4">
          <ErrorNotice error={test.error} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={`btn ${isOn ? '' : 'btn-primary'}`}
          disabled={!canSave}
          onClick={onEdit}
        >
          {isOn ? 'Change keys' : 'Set up'}
          <span className="sr-only"> for {title}</span>
        </button>
        {isOn && (
          <button
            type="button"
            className="btn btn-ghost"
            disabled={test.isPending}
            onClick={() => test.mutate()}
          >
            {test.isPending ? 'Testing…' : 'Test'}
            <span className="sr-only"> {title}</span>
          </button>
        )}
        <p role="status" className="font-medium text-success">
          {test.isSuccess && 'Works'}
        </p>
      </div>
    </Card>
  );
}
