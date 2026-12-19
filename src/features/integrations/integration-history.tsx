import { useState } from 'react';
import { Card } from '@/components/card';
import { DataList } from '@/components/data-list';
import { formatDateTime } from '@/lib/format';
import { useIntegrationHistory } from './integrations-api';

/** Shows who changed which key and when, but never the keys. */
export function IntegrationHistory() {
  const [page, setPage] = useState(1);
  const history = useIntegrationHistory(page);

  return (
    <Card title="History" description="Who changed which keys. The keys themselves are not shown.">
      <DataList
        query={history}
        name="the history"
        empty={{ title: 'No changes yet', description: 'Every change of a key appears here.' }}
        onPageChange={setPage}
      >
        {(changes) => (
          <ul>
            {changes.map(({ id, title, action, fields, changedBy, createdAt }) => (
              <li
                key={id}
                className="flex flex-wrap justify-between gap-x-4 border-b border-base-300 py-3 first:pt-0 last:border-0"
              >
                <div>
                  <p className="font-medium">
                    {title} {action === 'saved' ? 'changed' : 'removed'}
                  </p>
                  {fields.length > 0 && <p className="text-sm">{fields.join(', ')}</p>}
                </div>
                <p className="text-sm text-base-content/75">
                  {changedBy && `${changedBy}, `}
                  {formatDateTime(createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </DataList>
    </Card>
  );
}
