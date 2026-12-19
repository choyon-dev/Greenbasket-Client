import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { DataList } from '@/components/data-list';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { ErrorNotice } from '@/components/error-notice';
import { FilterBar } from '@/components/filter-bar';
import { OrderButtons } from '@/components/order-buttons';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import { ContentTabs } from '@/features/content/content-tabs';
import {
  useArrangePages,
  useContentList,
  type Content,
  type ContentKind,
} from '@/features/content/pages-api';
import { formatDateTime } from '@/lib/format';
import { moveItem } from '@/lib/move-item';
import { useUrlFilters } from '@/lib/use-url-filters';

function getState({ isPublished, publishedAt }: Content) {
  if (!isPublished) return { text: 'Draft', tint: 'bg-base-200' };
  if (publishedAt && new Date(publishedAt) > new Date()) {
    return { text: `From ${formatDateTime(publishedAt)}`, tint: 'bg-tint-sky' };
  }
  return { text: 'Published', tint: 'bg-tint-mint' };
}

function StateLabel({ content }: { content: Content }) {
  const { text, tint } = getState(content);
  return <span className={`rounded-full px-3 py-1 text-sm font-medium ${tint}`}>{text}</span>;
}

function NewLink({ kind, label }: { kind: ContentKind; label: string }) {
  return (
    <Link to={`/admin/content/${kind}/new`} className="btn btn-primary">
      <Plus aria-hidden="true" className="size-5" />
      {label}
    </Link>
  );
}

function TitleLink({ kind, content }: { kind: ContentKind; content: Content }) {
  return (
    <Link to={`/admin/content/${kind}/${content.id}`} className={ROW_ACTION_CLASSES}>
      {content.title}
    </Link>
  );
}

/** All pages together, because their order in this list is the order in the footer. */
export function PagesPage() {
  const pages = useContentList('pages', {});
  const arrangement = useArrangePages();
  const newLink = <NewLink kind="pages" label="New page" />;

  return (
    <>
      <PageHeader title="Pages" action={newLink} />
      <ContentTabs />
      <section
        aria-label="Page list"
        className="flex flex-col gap-4 rounded-box bg-base-100 p-5 sm:p-6"
      >
        {arrangement.error && <ErrorNotice error={arrangement.error} />}
        <DataList
          query={pages}
          name="pages"
          empty={{
            title: 'No pages yet',
            description:
              'Customers look for pages such as About us, Delivery, Refunds and Privacy.',
            action: newLink,
          }}
          onPageChange={() => undefined}
        >
          {(items) => {
            const renderOrder = (page: Content) => (
              <OrderButtons
                name={page.title}
                index={items.indexOf(page)}
                count={items.length}
                isDisabled={arrangement.isPending}
                onMove={(from, to) =>
                  arrangement.mutate(moveItem(items, from, to).map(({ id }) => id))
                }
              />
            );
            return (
              <DataTable
                isCompact
                items={items}
                getKey={({ id }) => id}
                columns={[
                  {
                    title: 'Title',
                    render: (page) => <TitleLink kind="pages" content={page} />,
                  },
                  { title: 'State', render: (page) => <StateLabel content={page} /> },
                  {
                    title: 'In the footer',
                    render: ({ showInFooter }) => (showInFooter ? 'Yes' : 'No'),
                  },
                  { title: 'Order', align: 'right', render: renderOrder },
                ]}
                renderCard={(page) => (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col items-start gap-2">
                      <TitleLink kind="pages" content={page} />
                      <StateLabel content={page} />
                    </div>
                    {renderOrder(page)}
                  </div>
                )}
              />
            );
          }}
        </DataList>
      </section>
    </>
  );
}

export function PostsPage() {
  const { filters, page, changeFilters, clearFilters, changePage } = useUrlFilters(['search']);
  const posts = useContentList('posts', { ...filters, page });
  const newLink = <NewLink kind="posts" label="New post" />;

  return (
    <>
      <PageHeader title="Blog" action={newLink} />
      <ContentTabs />
      <section
        aria-label="Post list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <FilterBar
          hasFilters={filters.search !== ''}
          onClear={clearFilters}
          search={
            <SearchInput
              label="Search posts"
              placeholder="Title"
              value={filters.search}
              onChange={(search) => changeFilters({ search })}
            />
          }
        />
        <DataList
          query={posts}
          name="posts"
          empty={{
            title: 'No posts found',
            description: 'The shop shows the blog as soon as the first post is published.',
            action: newLink,
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <DataTable
              isCompact
              items={items}
              getKey={({ id }) => id}
              columns={[
                { title: 'Title', render: (post) => <TitleLink kind="posts" content={post} /> },
                { title: 'State', render: (post) => <StateLabel content={post} /> },
                {
                  title: 'Last change',
                  render: ({ updatedAt }) => formatDateTime(updatedAt),
                },
              ]}
              renderCard={(post) => (
                <div className="flex items-start justify-between gap-3">
                  <TitleLink kind="posts" content={post} />
                  <StateLabel content={post} />
                </div>
              )}
            />
          )}
        </DataList>
      </section>
    </>
  );
}
