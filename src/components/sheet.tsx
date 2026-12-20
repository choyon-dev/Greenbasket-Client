import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Comes from below on a phone, where the thumb is, and from the right on a larger screen. The
 * browser keeps the focus inside and closes it with Escape.
 */
export function Sheet({ title, onClose, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself is a click on the area around the content.
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none animate-sheet-up overscroll-contain rounded-t-box bg-base-100 text-base-content backdrop:bg-neutral/60 sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-none sm:max-w-md sm:animate-sheet-in sm:rounded-none"
    >
      <div className="flex min-h-full flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-base-100 py-3 pr-3 pl-5">
          <h2 id={titleId} className="text-2xl font-bold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            className="btn btn-circle btn-ghost"
            onClick={onClose}
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </header>
        <div className="flex flex-1 flex-col px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </dialog>
  );
}
