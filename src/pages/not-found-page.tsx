import { Link } from 'react-router';
import { StatusMessage } from '@/components/status-message';

export function NotFoundPage() {
  return (
    <StatusMessage
      title="Page not found"
      description="The link may be old, or the page may have moved."
      action={
        <Link to="/" className="btn btn-primary">
          Go to the home page
        </Link>
      }
    />
  );
}
