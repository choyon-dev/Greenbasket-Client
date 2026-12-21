import { useParams } from 'react-router';
import { RichText } from '@/components/rich-text';
import { ArticleSkeleton, ContentProblem } from '@/features/content/content-states';
import { usePublicPage } from '@/features/content/public-content-api';
import { PageTitle } from '@/features/store/page-title';
import { formatDate } from '@/lib/format';

/** A page that staff wrote in the dashboard, such as delivery or refunds. */
export function ContentPage() {
  const { slug = '' } = useParams();
  const { data: page, error, refetch } = usePublicPage(slug);

  if (error) {
    return (
      <ContentProblem
        error={error}
        onRetry={() => void refetch()}
        backTo={{ label: 'Go to the home page', to: '/' }}
      />
    );
  }
  if (!page) return <ArticleSkeleton />;
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pt-6 pb-20 sm:px-6 lg:pt-10">
      <PageTitle title={page.title} />
      <h1 className="font-title text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.9] font-black break-words">
        {page.title}
      </h1>
      <p className="mt-3 text-sm text-base-content/75">Updated {formatDate(page.updatedAt)}</p>
      <div className="mt-8 text-lg">
        <RichText>{page.body}</RichText>
      </div>
    </article>
  );
}
