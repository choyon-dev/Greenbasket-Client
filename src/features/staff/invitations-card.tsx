import { useState } from 'react';
import { Card } from '@/components/card';
import { ErrorNotice } from '@/components/error-notice';
import { formatDateTime } from '@/lib/format';
import { RenewInvitationPanel } from './invite-panel';
import { useInvitations, useWithdrawInvitation, type Invitation } from './staff-api';

/** Invitations that were not accepted yet. */
export function InvitationsCard({ getTypeLabel }: { getTypeLabel: (type: string) => string }) {
  const { data: invitations, error, refetch } = useInvitations();
  const withdraw = useWithdrawInvitation();
  const [renewed, setRenewed] = useState<Invitation>();

  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />;
  if (!invitations?.length && !renewed) return null;

  return (
    <Card title="Open invitations">
      {withdraw.error && <ErrorNotice error={withdraw.error} />}
      <ul>
        {invitations?.map((invitation) => (
          <li
            key={invitation.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 py-3 first:pt-0 last:border-0 last:pb-0"
          >
            <div>
              <p className="font-medium break-all">{invitation.email}</p>
              <p className="text-sm text-base-content/75">
                {getTypeLabel(invitation.staffType)}, valid until{' '}
                {formatDateTime(invitation.expiresAt)}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-sm" onClick={() => setRenewed(invitation)}>
                New link<span className="sr-only"> for {invitation.email}</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={withdraw.isPending}
                onClick={() => withdraw.mutate(invitation.id)}
              >
                Withdraw<span className="sr-only"> the invitation of {invitation.email}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
      {renewed && (
        <RenewInvitationPanel invitation={renewed} onClose={() => setRenewed(undefined)} />
      )}
    </Card>
  );
}
