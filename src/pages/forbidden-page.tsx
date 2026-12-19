import { Link } from 'react-router';
import { StatusMessage } from '@/components/status-message';

/** Staff members without access to a page stay in the dashboard. Everybody else goes to the shop. */
export function ForbiddenPage({ isStaff = false }: { isStaff?: boolean }) {
  if (isStaff) {
    return (
      <StatusMessage
        title="You do not have access to this page"
        description="Ask the owner of the store if you need it for your work."
        action={
          <Link to="/admin" className="btn btn-primary">
            Go to the dashboard
          </Link>
        }
      />
    );
  }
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
