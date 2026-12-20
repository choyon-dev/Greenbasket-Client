import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

interface MenuButtonProps {
  label: string;
  /** What the button shows. */
  icon: ReactNode;
  buttonClassName: string;
  /** Links and buttons. They get a function that closes the menu. */
  children: (close: () => void) => ReactNode;
}

/** A button that opens a small list. It closes with Escape, or when the person goes elsewhere. */
export function MenuButton({ label, icon, buttonClassName, children }: MenuButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return;
        setIsOpen(false);
        buttonRef.current?.focus();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={listId}
        className={buttonClassName}
        onClick={() => setIsOpen(!isOpen)}
      >
        {icon}
      </button>
      <div
        id={listId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-40 mt-2 min-w-52 rounded-box bg-base-100 p-2 text-base-content shadow-xl [&_:focus-visible]:outline-primary"
      >
        {children(() => setIsOpen(false))}
      </div>
    </div>
  );
}
