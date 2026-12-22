import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { ListSkeleton } from '@/components/skeletons';
import { IntegrationCard } from '@/features/integrations/integration-card';
import { IntegrationHistory } from '@/features/integrations/integration-history';
import { IntegrationPanel } from '@/features/integrations/integration-panel';
import { useIntegrations } from '@/features/integrations/integrations-api';
import { useUrlFilters } from '@/lib/use-url-filters';

export function IntegrationsPage() {
  const { data, error, refetch } = useIntegrations();
  const { openId, open, close } = useUrlFilters([]);

  if (!data) {
    return (
      <>
        <PageHeader title="Integrations" />
        {error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <ListSkeleton label="Loading the integrations" rows={4} />
        )}
      </>
    );
  }

  const openIntegration = data.integrations.find(({ name }) => name === openId);
  return (
    <>
      <PageHeader title="Integrations" />
      <p className="max-w-3xl">
        Keys of the services that the shop uses. They are stored encrypted, work at once, and are
        never shown again after saving.
      </p>
      {!data.canSave && (
        <p className="max-w-3xl rounded-field bg-tint-butter px-4 py-3">
          To save keys here, set SETTINGS_ENCRYPTION_KEY on the server and restart it.
        </p>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        {data.integrations.map((integration) => (
          <IntegrationCard
            key={integration.name}
            integration={integration}
            canSave={data.canSave}
            onEdit={() => open(integration.name)}
          />
        ))}
      </div>
      <IntegrationHistory />
      {openIntegration && data.canSave && (
        <IntegrationPanel
          key={openIntegration.name}
          integration={openIntegration}
          webhookUrl={data.webhookUrl}
          googleRedirectUrl={data.googleRedirectUrl}
          onClose={close}
        />
      )}
    </>
  );
}
