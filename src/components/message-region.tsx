import { X } from 'lucide-react';
import { hideMessage, useMessage } from '@/lib/messages';

/** The one place in which short messages appear. Above the bottom bar of a phone. */
export function MessageRegion() {
  const message = useMessage();
  const isVisible = message && !message.isSilent;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-6">
      <div
        role="status"
        className={
          isVisible
            ? 'pointer-events-auto flex max-w-md items-center gap-2 rounded-box bg-base-content py-2 pr-2 pl-5 text-base-100 shadow-lg'
            : 'sr-only'
        }
      >
        {message && <p key={message.id}>{message.text}</p>}
        {isVisible && (
          <button
            type="button"
            aria-label="Close message"
            className="btn btn-circle border-0 bg-transparent text-base-100 hover:bg-white/15 focus-visible:outline-base-100"
            onClick={hideMessage}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>
    </div>
  );
}
