import { House } from 'lucide-react';
import { useId } from 'react';
import type { AisleColour } from '@/features/catalogue/aisle-colour';
import { useStore } from '@/features/store/use-store';
import { SectionHeading, WIDTH } from './section-heading';

interface TextSectionProps {
  heading: string;
  items: { title: string; text: string }[];
}

/**
 * The steps stand on a dotted road that ends at a front door: down the page on a phone, across it on
 * a computer. Only the road is drawing; the steps come from the dashboard.
 */
export function StepsSection({ heading, items }: TextSectionProps) {
  const brandColour = useStore().data?.brandColour;
  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <ol className="mt-6 grid lg:mt-10 lg:auto-cols-fr lg:grid-flow-col lg:gap-6">
        {items.map(({ title, text }, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={title}
              className={`relative grid grid-cols-[3.5rem_1fr] gap-x-4 before:absolute before:top-16 before:bottom-2 before:left-7 before:border-l-3 before:border-dotted before:border-base-content/45 lg:grid-cols-1 lg:content-start lg:gap-y-4 lg:pb-0 lg:before:top-7 lg:before:bottom-auto lg:before:left-18 lg:before:border-t-3 lg:before:border-l-0 ${isLast ? 'pb-22 lg:before:right-20' : 'pb-8 lg:before:right-2'}`}
            >
              <span
                aria-hidden="true"
                className="grid size-14 place-items-center rounded-full bg-base-content font-title text-3xl font-black text-base-100"
              >
                {index + 1}
              </span>
              <div className="pt-1 lg:pt-0">
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1 max-w-prose text-base-content/80">{text}</p>
              </div>
              {isLast && (
                <span
                  aria-hidden="true"
                  data-aisle={brandColour}
                  className="absolute bottom-0 left-0 grid size-14 surface-aisle place-items-center rounded-full lg:top-0 lg:right-0 lg:bottom-auto lg:left-auto"
                >
                  <House className="size-7" strokeWidth={2.25} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Neighbours always differ, also with the largest number of reasons. */
const BENEFIT_COLOURS: AisleColour[] = ['lagoon', 'mango', 'tomato', 'blueberry', 'rose', 'leaf'];

/** One row that people swipe on a phone, a grid from a tablet on. */
export function BenefitsSection({ heading, items }: TextSectionProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId}>
      <div className={WIDTH}>
        <SectionHeading id={headingId}>{heading}</SectionHeading>
      </div>
      {/* Nothing in the cards takes the focus, so the row takes it: keys scroll it on a phone. */}
      <ul
        tabIndex={0}
        aria-labelledby={headingId}
        className="mt-5 swipe-row scroll-px-4 gap-3 px-4 pb-2 sm:mx-auto sm:grid sm:max-w-[86rem] sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] sm:gap-4 sm:px-6 lg:mt-8"
      >
        {items.map(({ title, text }, index) => (
          <li
            key={title}
            data-aisle={BENEFIT_COLOURS[index % BENEFIT_COLOURS.length]}
            className="w-[min(78vw,20rem)] surface-aisle rounded-[1.75rem] p-6 sm:w-auto lg:p-9"
          >
            <h3 className="font-title text-4xl leading-none font-black">{title}</h3>
            <p className="mt-3 max-w-prose text-lg leading-snug">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
