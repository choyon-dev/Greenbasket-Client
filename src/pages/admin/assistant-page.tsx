import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { FormSkeleton } from '@/components/skeletons';
import { AskedQuestions } from '@/features/assistant-settings/asked-questions';
import { useAssistantSettings } from '@/features/assistant-settings/assistant-settings-api';
import { AssistantSettingsForm } from '@/features/assistant-settings/assistant-settings-form';

export function AssistantPage() {
  const { data: settings, error, refetch } = useAssistantSettings();
  return (
    <>
      <PageHeader title="Shopping assistant" />
      {settings ? (
        <>
          <AssistantSettingsForm settings={settings} />
          <AskedQuestions />
        </>
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <FormSkeleton label="Loading the assistant" />
      )}
    </>
  );
}
