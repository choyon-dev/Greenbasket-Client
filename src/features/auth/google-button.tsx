import { useMutation } from '@tanstack/react-query';
import { ErrorNotice } from '@/components/error-notice';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { useStoreFeatures } from '@/features/session/use-store-features';

/** Leaves the site for Google and comes back to the login page, which then moves on. */
export function GoogleButton() {
  const { data: features } = useStoreFeatures();
  const signIn = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: window.location.pathname + window.location.search,
        errorCallbackURL: '/login',
      });
      throwAuthError(error);
    },
  });

  if (!features?.isGoogleSignInEnabled) return null;

  return (
    <div className="flex flex-col gap-5">
      <div className="divider my-0">or</div>
      {signIn.error && <ErrorNotice error={signIn.error} />}
      <button
        type="button"
        className="btn btn-lg"
        disabled={signIn.isPending}
        onClick={() => signIn.mutate()}
      >
        Continue with Google
      </button>
    </div>
  );
}
