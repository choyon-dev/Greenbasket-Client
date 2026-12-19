import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface SidePanelProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A modal panel at the right edge. The browser keeps the focus inside and closes it with Escape. */
export function SidePanel({ title, onClose, children }: SidePanelProps) {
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
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-lg bg-base-100 text-base-content backdrop:bg-neutral/50"
    >
      <div className="flex min-h-full flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-base-300 bg-base-100 px-6 py-4">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            className="btn btn-circle btn-ghost"
            onClick={onClose}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>
        <div className="flex-1 px-6 py-6">{children}</div>
      </div>
    </dialog>
  );
}
