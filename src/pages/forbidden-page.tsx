import { Link } from 'react-router';
import { StatusMessage } from '@/components/status-message';

export function ForbiddenPage() {
  return (
    <StatusMessage
      title="This page is for the store team"
      description="Your account does not have access. Sign in with another account, or go back to the shop."
      action={
        <Link to="/" className="btn btn-primary">
          Go to the home page
        </Link>
      }
    />
  );
}
