import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { usePageData } from '@/lib/use-page-data';

const pageSchema = z.object({
  title: z.string(),
  slug: z.string(),
  /** Markdown that staff wrote. */
  body: z.string(),
  updatedAt: z.string(),
});

const postSummarySchema = z.object({
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().nullable(),
  coverImageUrl: z.string().nullable(),
  publishedAt: z.string().nullable(),
});

const postSchema = postSummarySchema.extend({
  body: z.string(),
  authorName: z.string().nullable(),
});

export type PostSummary = z.infer<typeof postSummarySchema>;

export const POSTS_PER_PAGE = 9;

/** A published page, such as delivery or refunds. */
export function usePublicPage(slug: string) {
  return useQuery({
    queryKey: ['content', 'page', slug],
    queryFn: ({ signal }) => apiRequest(`/pages/${slug}`, { schema: pageSchema, signal }),
  });
}

export function usePublicPosts(page: number) {
  return usePageData({
    queryKey: ['content', 'posts'],
    path: '/posts',
    schema: postSummarySchema,
    params: { page, limit: POSTS_PER_PAGE },
  });
}

export function usePublicPost(slug: string) {
  return useQuery({
    queryKey: ['content', 'post', slug],
    queryFn: ({ signal }) => apiRequest(`/posts/${slug}`, { schema: postSchema, signal }),
  });
}

export const getPostPath = (slug: string) => `/blog/${slug}`;
