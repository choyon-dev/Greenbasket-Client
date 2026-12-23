import { X } from 'lucide-react';
import { Card } from '@/components/card';
import { ErrorNotice } from '@/components/error-notice';
import { formatDate } from '@/lib/format';
import { useAskedQuestions, useForgetQuestions } from './assistant-settings-api';

/** What customers asked for and the shop did not have: ideas for the range. */
export function AskedQuestions() {
  const { data: questions, error, refetch } = useAskedQuestions();
  const forget = useForgetQuestions();

  return (
    <Card
      title="What customers asked for"
      description="Products and services that customers asked the assistant about and the shop did not have. Only the topic is kept, never who asked."
      action={
        questions && questions.length > 0 ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={forget.isPending}
            onClick={() => forget.mutate(null)}
          >
            Clear the list
          </button>
        ) : undefined
      }
    >
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !questions ? (
        <p className="text-base-content/75">Loading…</p>
      ) : questions.length === 0 ? (
        <p className="text-base-content/75">Nothing yet. Topics appear here as customers ask.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Asked for</th>
              <th scope="col" className="text-right">
                Times
              </th>
              <th scope="col">Last time</th>
              <th scope="col">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {questions.map(({ id, topic, count, lastAskedAt }) => (
              <tr key={id}>
                <td className="font-medium">{topic}</td>
                <td className="text-right tabular-nums">{count}</td>
                <td>{formatDate(lastAskedAt)}</td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-square btn-ghost btn-sm"
                    aria-label={`Remove ${topic}`}
                    disabled={forget.isPending}
                    onClick={() => forget.mutate(id)}
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
