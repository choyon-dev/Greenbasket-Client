import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { SidePanel } from '@/components/side-panel';
import { PasswordConfirmation } from './password-confirmation';
import { useChangeStaff, type StaffMember, type StaffType } from './staff-api';
import { StaffTypeField } from './staff-type-field';

interface StaffMemberPanelProps {
  member: StaffMember;
  staffTypes: StaffType[];
  onClose: () => void;
}

export function StaffMemberPanel({ member, staffTypes, onClose }: StaffMemberPanelProps) {
  const [staffType, setStaffType] = useState(member.staffType ?? '');
  const [password, setPassword] = useState('');
  const change = useChangeStaff(member.id, onClose);
  const isActive = member.status === 'active';

  return (
    <SidePanel title={member.name} onClose={onClose}>
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          change.mutate({ staffType, password });
        }}
      >
        <p className="break-all">{member.email}</p>
        <StaffTypeField staffTypes={staffTypes} value={staffType} onChange={setStaffType} />
        <PasswordConfirmation value={password} error={change.error} onChange={setPassword} />
        {change.error && <ErrorNotice error={change.error} />}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={change.isPending || !password || staffType === (member.staffType ?? '')}
          >
            {change.isPending ? 'Saving…' : 'Save access'}
          </button>
          <button
            type="button"
            className="btn"
            disabled={change.isPending || !password}
            onClick={() => change.mutate({ status: isActive ? 'inactive' : 'active', password })}
          >
            {isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
        <p className="text-sm">
          {isActive
            ? 'Deactivating signs the person out everywhere. Orders and records keep the name.'
            : 'This person cannot sign in to the dashboard.'}
        </p>
      </form>
    </SidePanel>
  );
}
