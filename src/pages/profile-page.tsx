import { PageHeader } from '@/components/page-header';
import { EmailForm } from '@/features/profile/email-form';
import { PasswordForm } from '@/features/profile/password-form';
import { ProfileForm } from '@/features/profile/profile-form';
import { SignOutCard } from '@/features/profile/sign-out-card';
import { useCurrentUser } from '@/features/session/use-current-user';

/** Used by the administrator and by customers. */
export function ProfilePage() {
  const { data: user } = useCurrentUser();
  if (!user) return null;

  return (
    <>
      <PageHeader title="Profile" />
      <div className="flex max-w-3xl flex-col gap-6">
        <ProfileForm user={user} />
        <EmailForm currentEmail={user.email} />
        <PasswordForm />
        {/* Customers sign out from the account menu of the shop. */}
        {user.role === 'admin' && <SignOutCard />}
      </div>
    </>
  );
}
