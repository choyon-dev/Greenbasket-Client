import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

interface FooterGroupProps {
  title: string;
  /** Always open, also on a phone. */
  isAlwaysOpen?: boolean;
  children: ReactNode;
}

const TITLE = 'font-title text-2xl leading-none font-black';

/** A group of links. A phone shows only its title until somebody opens it. */
export function FooterGroup({ title, isAlwaysOpen = false, children }: FooterGroupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();

  return (
    <section className="border-b border-current/20 py-1 lg:border-0 lg:py-0">
      <h2>
        {isAlwaysOpen ? (
          <span className={`flex min-h-12 items-center lg:mb-2 lg:min-h-0 ${TITLE}`}>{title}</span>
        ) : (
          <>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={contentId}
              className={`flex min-h-12 w-full cursor-pointer items-center justify-between lg:hidden ${TITLE}`}
              onClick={() => setIsOpen(!isOpen)}
            >
              {title}
              <ChevronDown
                aria-hidden="true"
                className={`size-6 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <span className={`mb-2 hidden lg:block ${TITLE}`}>{title}</span>
          </>
        )}
      </h2>
      <div id={contentId} className={isAlwaysOpen || isOpen ? 'pb-3 lg:pb-0' : 'max-lg:hidden'}>
        {children}
      </div>
    </section>
  );
}
