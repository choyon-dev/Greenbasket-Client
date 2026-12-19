import { useState } from 'react';
import type { SentInvitation } from './staff-api';

/** The link is shown once, because the server keeps only a hash of it. */
export function InvitationLink({ invitation }: { invitation: SentInvitation }) {
  const [isCopied, setIsCopied] = useState(false);
  const { email, link, isEmailSent } = invitation;

  return (
    <div className="flex flex-col gap-4">
      <p>
        {isEmailSent
          ? `We sent the invitation to ${email}. You can also share this link yourself.`
          : `The store cannot send emails at the moment. Send this link to ${email} yourself.`}
      </p>
      <p className="rounded-field bg-base-200 px-4 py-3 break-all">{link}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void navigator.clipboard.writeText(link).then(() => setIsCopied(true))}
        >
          Copy link
        </button>
        <p role="status" className="font-medium text-success">
          {isCopied && 'Copied'}
        </p>
      </div>
      <p className="text-sm">
        It works once and for three days, and is not shown again. Give it only to this person.
      </p>
    </div>
  );
}
