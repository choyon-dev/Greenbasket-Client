import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { FormSkeleton } from '@/components/skeletons';
import { ContentForm } from '@/features/content/content-form';
import {
  useContent,
  useDeleteContent,
  type Content,
  type ContentKind,
} from '@/features/content/pages-api';

const NAMES: Record<ContentKind, { one: string; list: string }> = {
  pages: { one: 'page', list: 'All pages' },
  posts: { one: 'post', list: 'All posts' },
};

function BackLink({ kind }: { kind: ContentKind }) {
  return (
    <Link to={`/admin/content/${kind}`} className="link">
      {NAMES[kind].list}
    </Link>
  );
}

function NewContent({ kind }: { kind: ContentKind }) {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title={`New ${NAMES[kind].one}`} action={<BackLink kind={kind} />} />
      <ContentForm
        kind={kind}
        onSaved={({ id }) => void navigate(`/admin/content/${kind}/${id}`, { replace: true })}
      />
    </>
  );
}

function DeleteContent({ kind, content }: { kind: ContentKind; content: Content }) {
  const navigate = useNavigate();
  const [isAsking, setIsAsking] = useState(false);
  const deletion = useDeleteContent(kind, () => void navigate(`/admin/content/${kind}`));
  const { one } = NAMES[kind];
  return (
    <>
      <button type="button" className="btn self-start" onClick={() => setIsAsking(true)}>
        Delete {one}
      </button>
      {isAsking && (
        <ConfirmDialog
          title={`Delete ${content.title}?`}
          confirmLabel={`Delete ${one}`}
          pendingLabel="Deleting…"
          isPending={deletion.isPending}
          error={deletion.error}
          onConfirm={() => deletion.mutate(content.id)}
          onClose={() => setIsAsking(false)}
        >
          <p>This cannot be undone. To hide the {one} for a while, switch off Published.</p>
        </ConfirmDialog>
      )}
    </>
  );
}

function EditContent({ kind }: { kind: ContentKind }) {
  const { contentId = '' } = useParams();
  const { data: content, error, refetch } = useContent(kind, contentId);
  return (
    <>
      <PageHeader title={content?.title ?? 'Content'} action={<BackLink kind={kind} />} />
      {content ? (
        <>
          <ContentForm key={content.id} kind={kind} content={content} />
          <DeleteContent kind={kind} content={content} />
        </>
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <FormSkeleton label="Loading the text" />
      )}
    </>
  );
}

export const NewPagePage = () => <NewContent kind="pages" />;
export const EditPagePage = () => <EditContent kind="pages" />;
export const NewPostPage = () => <NewContent kind="posts" />;
export const EditPostPage = () => <EditContent kind="posts" />;
