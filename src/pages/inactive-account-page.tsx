import { StatusMessage } from '@/components/status-message';
import { useSignOut } from '@/features/session/use-sign-out';
import { useStore } from '@/features/store/use-store';

/** For customers whose account the store has deactivated. */
export function InactiveAccountPage() {
  const { data: store } = useStore();
  const signOut = useSignOut();
  const contact = [store?.contact.phone, store?.contact.email].filter(Boolean).join(' or ');

  return (
    <StatusMessage
      title="Your account is deactivated"
      description={`You cannot order or see your orders. Contact the store${contact && ` at ${contact}`} if this is a mistake.`}
      action={
        <button
          type="button"
          className="btn btn-primary"
          disabled={signOut.isPending}
          onClick={() => signOut.mutate()}
        >
          {signOut.isPending ? 'Signing out…' : 'Sign out'}
        </button>
      }
    />
  );
}
