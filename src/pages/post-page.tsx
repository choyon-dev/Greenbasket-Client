import { ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { RichText } from '@/components/rich-text';
import { ArticleSkeleton, ContentProblem } from '@/features/content/content-states';
import { usePublicPost } from '@/features/content/public-content-api';
import { PageTitle } from '@/features/store/page-title';
import { formatDate } from '@/lib/format';

export function PostPage() {
  const { slug = '' } = useParams();
  const { data: post, error, refetch } = usePublicPost(slug);

  if (error) {
    return (
      <ContentProblem
        error={error}
        onRetry={() => void refetch()}
        backTo={{ label: 'All posts', to: '/blog' }}
      />
    );
  }
  if (!post) return <ArticleSkeleton />;
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pt-6 pb-20 sm:px-6 lg:pt-10">
      <PageTitle title={post.title} description={post.excerpt} />
      <Link
        to="/blog"
        className="inline-flex min-h-11 items-center gap-1 font-semibold underline-offset-4 hover:underline"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
        All posts
      </Link>
      <h1 className="mt-2 font-title text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.9] font-black break-words">
        {post.title}
      </h1>
      <p className="mt-3 text-sm text-base-content/75">
        {[post.authorName, post.publishedAt && formatDate(post.publishedAt)]
          .filter(Boolean)
          .join(', ')}
      </p>
      {post.coverImageUrl && (
        <img
          src={post.coverImageUrl}
          alt=""
          className="mt-8 aspect-[16/9] w-full rounded-box object-cover"
        />
      )}
      <div className="mt-8 text-lg">
        <RichText>{post.body}</RichText>
      </div>
    </article>
  );
}
