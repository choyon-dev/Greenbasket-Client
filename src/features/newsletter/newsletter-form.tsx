import { useId, useState, type FormEvent } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { useStore } from '@/features/store/use-store';
import { useSubscribe } from './newsletter-api';

interface NewsletterFormProps {
  /** For a dark background, such as the footer. */
  tone?: 'light' | 'dark';
}

/** Shown only while the store can send the confirmation email. */
export function NewsletterForm({ tone = 'light' }: NewsletterFormProps) {
  const { data: store } = useStore();
  const subscribe = useSubscribe();
  const [email, setEmail] = useState('');
  const id = useId();

  if (!store?.hasNewsletter) return null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    subscribe.mutate(email.trim());
  }

  return (
    <div className="flex max-w-md flex-col gap-3">
      <div>
        <h2 id={id} className="text-xl font-bold">
          Offers in your inbox
        </h2>
        <p className={tone === 'dark' ? 'opacity-80' : 'text-base-content/75'}>
          New products and offers from {store.storeName}, about once a week.
        </p>
      </div>
      {subscribe.isSuccess ? (
        <p role="status" className="font-semibold">
          Check your inbox and open the link to confirm.
        </p>
      ) : (
        <form aria-labelledby={id} className="flex flex-col gap-2" onSubmit={handleSubmit}>
          <div className="join w-full">
            <input
              type="email"
              required
              autoComplete="email"
              aria-label="Email address"
              placeholder="you@example.com"
              className="input join-item w-full text-base-content"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button
              type="submit"
              className="btn join-item btn-primary"
              disabled={subscribe.isPending}
            >
              {subscribe.isPending ? 'Sending…' : 'Sign up'}
            </button>
          </div>
          <p className={`text-sm ${tone === 'dark' ? 'opacity-80' : 'text-base-content/75'}`}>
            We send a link to confirm first. You can stop at any time.
          </p>
          {subscribe.error && <ErrorNotice error={subscribe.error} />}
        </form>
      )}
    </div>
  );
}
