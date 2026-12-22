import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { useNewsletterLink } from '@/features/newsletter/newsletter-api';
import { PageTitle } from '@/features/store/page-title';

const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';

/** Opened from the links in the newsletter emails. */
export function NewsletterPage() {
  const [searchParams] = useSearchParams();
  const confirmToken = searchParams.get('confirm');
  const unsubscribeToken = searchParams.get('unsubscribe');
  const action = confirmToken ? 'confirm' : 'unsubscribe';
  const token = confirmToken ?? unsubscribeToken;
  const link = useNewsletterLink();
  const { mutate } = link;
  // A link works once, so a second run of the effect must not use it again.
  const usedToken = useRef<string | null>(null);

  useEffect(() => {
    if (!token || usedToken.current === token) return;
    usedToken.current = token;
    mutate({ action, token });
  }, [action, token, mutate]);

  const title = action === 'confirm' ? 'Newsletter confirmed' : 'Newsletter stopped';
  return (
    <div className={`${WIDTH} flex max-w-xl flex-col gap-4 py-16`}>
      <PageTitle title="Newsletter" />
      <h1 className="font-title text-5xl font-black">Newsletter</h1>
      {!token ? (
        <p>This link is not complete. Open it again from the email.</p>
      ) : link.error ? (
        <ErrorNotice error={link.error} />
      ) : link.isSuccess ? (
        <div role="status" className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p>
            {action === 'confirm'
              ? 'Thank you. Offers and news now reach your inbox.'
              : 'You will not receive the newsletter any more.'}
          </p>
        </div>
      ) : (
        <p role="status">One moment…</p>
      )}
      <Link to="/" className="btn w-fit">
        Back to the shop
      </Link>
    </div>
  );
}
