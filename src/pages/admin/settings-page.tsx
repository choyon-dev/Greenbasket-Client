import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { FormSkeleton } from '@/components/skeletons';
import { useAdminSettings } from '@/features/settings/settings-api';
import { SettingsForm } from '@/features/settings/settings-form';

export function SettingsPage() {
  const { data: settings, error, refetch } = useAdminSettings();
  return (
    <>
      <PageHeader title="Store settings" />
      {settings ? (
        <SettingsForm settings={settings} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <FormSkeleton label="Loading the settings" />
      )}
    </>
  );
}
