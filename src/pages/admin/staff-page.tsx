import { UserPlus } from 'lucide-react';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { ListSkeleton } from '@/components/skeletons';
import { useCurrentUser } from '@/features/session/use-current-user';
import { InvitationsCard } from '@/features/staff/invitations-card';
import { InvitePanel } from '@/features/staff/invite-panel';
import { useStaff, type StaffMember } from '@/features/staff/staff-api';
import { StaffMemberPanel } from '@/features/staff/staff-member-panel';
import { formatDate } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const INVITE = 'invite';

export function StaffPage() {
  const { data: user } = useCurrentUser();
  const { data, error, refetch } = useStaff();
  const { openId, open, close } = useUrlFilters([]);

  const getTypeLabel = (type: string | null) =>
    data?.staffTypes.find(({ value }) => value === type)?.label ?? 'No access';
  // Nobody can change the own access, so the own row does not open.
  const openMember = data?.staff.find(({ id }) => id === openId && id !== user?.id);

  const renderName = (member: StaffMember) => (
    <div>
      {member.id === user?.id ? (
        <p className="font-semibold">{member.name} (you)</p>
      ) : (
        <button type="button" className={ROW_ACTION_CLASSES} onClick={() => open(member.id)}>
          {member.name}
        </button>
      )}
      <p className="text-sm break-all text-base-content/75">{member.email}</p>
    </div>
  );
  const renderStatus = ({ status }: StaffMember) => (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium ${status === 'active' ? 'bg-tint-mint' : 'bg-tint-peach'}`}
    >
      {status === 'active' ? 'Active' : 'Deactivated'}
    </span>
  );

  return (
    <>
      <PageHeader
        title="Staff"
        action={
          <button type="button" className="btn btn-primary" onClick={() => open(INVITE)}>
            <UserPlus aria-hidden="true" className="size-5" />
            Invite staff
          </button>
        }
      />
      <section aria-label="Staff list" className="rounded-box bg-base-100 p-5 sm:p-6">
        {data ? (
          <DataTable
            isCompact
            items={data.staff}
            getKey={({ id }) => id}
            columns={[
              { title: 'Name', render: renderName },
              { title: 'Access', render: ({ staffType }) => getTypeLabel(staffType) },
              { title: 'Since', render: ({ createdAt }) => formatDate(createdAt) },
              { title: 'Status', render: renderStatus },
            ]}
            renderCard={(member) => (
              <>
                <div className="flex items-start justify-between gap-3">
                  {renderName(member)}
                  {renderStatus(member)}
                </div>
                <p>{getTypeLabel(member.staffType)}</p>
              </>
            )}
          />
        ) : error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <ListSkeleton label="Loading the staff" rows={3} />
        )}
      </section>
      <InvitationsCard getTypeLabel={getTypeLabel} />

      {openId === INVITE && data && <InvitePanel staffTypes={data.staffTypes} onClose={close} />}
      {openMember && data && (
        <StaffMemberPanel
          key={openMember.id}
          member={openMember}
          staffTypes={data.staffTypes}
          onClose={close}
        />
      )}
    </>
  );
}
