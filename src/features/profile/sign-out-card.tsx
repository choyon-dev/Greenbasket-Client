import { LogOut } from 'lucide-react';
import { Card } from '@/components/card';
import { useSignOut } from '@/features/session/use-sign-out';

export function SignOutCard() {
  const signOut = useSignOut();
  return (
    <Card title="Sign out" description="Ends your session on this device.">
      <button
        type="button"
        className="btn btn-outline"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
      >
        <LogOut aria-hidden="true" className="size-5" />
        {signOut.isPending ? 'Signing out…' : 'Sign out'}
      </button>
    </Card>
  );
}
