import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { FormField } from '@/components/form-fields';
import { SidePanel } from '@/components/side-panel';
import { emailSchema } from '@/lib/form-schemas';
import { InvitationLink } from './invitation-link';
import { PasswordConfirmation } from './password-confirmation';
import { useInviteStaff, useRenewInvitation, type Invitation, type StaffType } from './staff-api';
import { StaffTypeField } from './staff-type-field';

interface InvitePanelProps {
  staffTypes: StaffType[];
  onClose: () => void;
}

export function InvitePanel({ staffTypes, onClose }: InvitePanelProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [staffType, setStaffType] = useState('');
  const [password, setPassword] = useState('');
  const invite = useInviteStaff();

  return (
    <SidePanel title="Invite staff" onClose={onClose}>
      {invite.data ? (
        <InvitationLink invitation={invite.data} />
      ) : (
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            const result = emailSchema.safeParse(email.trim());
            setEmailError(result.error?.issues[0]?.message);
            if (result.success) invite.mutate({ email: result.data, staffType, password });
          }}
        >
          <FormField
            label="Email"
            type="email"
            autoComplete="off"
            hint="It must not belong to a customer account."
            error={emailError}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <StaffTypeField staffTypes={staffTypes} value={staffType} onChange={setStaffType} />
          <PasswordConfirmation value={password} error={invite.error} onChange={setPassword} />
          {invite.error && <ErrorNotice error={invite.error} />}
          <button
            type="submit"
            className="btn btn-primary self-start"
            disabled={invite.isPending || !password || !staffType}
          >
            {invite.isPending ? 'Inviting…' : 'Invite'}
          </button>
        </form>
      )}
    </SidePanel>
  );
}

interface RenewPanelProps {
  invitation: Invitation;
  onClose: () => void;
}

export function RenewInvitationPanel({ invitation, onClose }: RenewPanelProps) {
  const [password, setPassword] = useState('');
  const renew = useRenewInvitation(invitation.id);

  return (
    <SidePanel title="New invitation link" onClose={onClose}>
      {renew.data ? (
        <InvitationLink invitation={renew.data} />
      ) : (
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            renew.mutate({ password });
          }}
        >
          <p>Create a new link for {invitation.email}. The old link stops working at once.</p>
          <PasswordConfirmation value={password} error={renew.error} onChange={setPassword} />
          {renew.error && <ErrorNotice error={renew.error} />}
          <button
            type="submit"
            className="btn btn-primary self-start"
            disabled={renew.isPending || !password}
          >
            {renew.isPending ? 'Creating…' : 'Create new link'}
          </button>
        </form>
      )}
    </SidePanel>
  );
}
