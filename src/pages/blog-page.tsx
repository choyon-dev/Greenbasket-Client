import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorNotice } from '@/components/error-notice';
import {
  getPostPath,
  usePublicPosts,
  type PostSummary,
} from '@/features/content/public-content-api';
import { PageTitle } from '@/features/store/page-title';
import { formatDate } from '@/lib/format';

const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';

function PostCard({ post }: { post: PostSummary }) {
  return (
    <li className="group relative flex flex-col gap-3 rounded-box bg-base-200 p-4">
      {post.coverImageUrl ? (
        <img
          src={post.coverImageUrl}
          alt=""
          loading="lazy"
          className="aspect-[16/10] w-full rounded-field object-cover"
        />
      ) : (
        <div aria-hidden="true" className="aspect-[16/10] w-full rounded-field bg-base-300" />
      )}
      {post.publishedAt && (
        <p className="text-sm text-base-content/75">{formatDate(post.publishedAt)}</p>
      )}
      <h2 className="font-title text-3xl leading-none font-black">
        <Link
          to={getPostPath(post.slug)}
          className="after:absolute after:inset-0 group-hover:underline"
        >
          {post.title}
        </Link>
      </h2>
      {post.excerpt && <p className="line-clamp-3">{post.excerpt}</p>}
    </li>
  );
}

/** Posts that staff published, newest first, with the page in the address. */
export function BlogPage() {
  const [params] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const { data, error, refetch } = usePublicPosts(page);
  const totalPages = data?.meta.totalPages ?? 0;

  return (
    <div className={`${WIDTH} pt-6 pb-20 lg:pt-10`}>
      <PageTitle title="Blog" />
      <h1 className="font-title text-[clamp(3rem,9vw,7rem)] leading-[0.9] font-black">Blog</h1>
      {error ? (
        <div className="mt-8">
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        </div>
      ) : !data ? (
        <div role="status" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Loading posts</span>
          {[1, 2, 3].map((key) => (
            <div key={key} className="h-80 skeleton rounded-box" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState title="No posts yet" description="The store has not written anything yet." />
      ) : (
        <>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </ul>
          {totalPages > 1 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3">
              {page > 1 && (
                <Link to={`?page=${page - 1}`} className="btn">
                  <ChevronLeft aria-hidden="true" className="size-5" />
                  Newer posts
                </Link>
              )}
              <p className="tabular-nums">
                Page {page} of {totalPages}
              </p>
              {page < totalPages && (
                <Link to={`?page=${page + 1}`} className="btn">
                  Older posts
                  <ChevronRight aria-hidden="true" className="size-5" />
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
