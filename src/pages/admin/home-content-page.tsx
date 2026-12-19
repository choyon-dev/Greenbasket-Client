import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { FormSkeleton } from '@/components/skeletons';
import { ContentTabs } from '@/features/content/content-tabs';
import { useHomeContent } from '@/features/content/home-content-api';
import { HomeContentForm } from '@/features/content/home-content-form';

export function HomeContentPage() {
  const { data: content, error, refetch } = useHomeContent();
  return (
    <>
      <PageHeader title="Home page" />
      <ContentTabs />
      {content ? (
        <HomeContentForm content={content} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <FormSkeleton label="Loading the home page" />
      )}
    </>
  );
}
