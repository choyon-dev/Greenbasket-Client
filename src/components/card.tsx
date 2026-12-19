import { useId, type ReactNode } from 'react';

interface CardProps {
  title: string;
  description?: string;
  /** Shown at the right of the title. */
  action?: ReactNode;
  children: ReactNode;
}

/** A titled white section on the page background. */
export function Card({ title, description, action, children }: CardProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="rounded-box bg-base-100 p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          {description && <p className="mt-1 text-base-content/75">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
