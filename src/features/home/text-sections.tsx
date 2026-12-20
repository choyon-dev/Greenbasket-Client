import type { AisleColour } from '@/features/catalogue/aisle-colour';
import { SectionHeading, WIDTH } from './section-heading';

interface TextSectionProps {
  heading: string;
  items: { title: string; text: string }[];
}

export function StepsSection({ heading, items }: TextSectionProps) {
  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <ol className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] lg:mt-8">
        {items.map(({ title, text }, index) => (
          <li key={title} className="flex gap-4 sm:border-t-3 sm:border-base-content sm:pt-4">
            <span aria-hidden="true" className="w-9 font-title text-6xl leading-[0.85] font-black">
              {index + 1}
            </span>
            <div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="max-w-prose text-base-content/80">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Neighbours always differ, also with the largest number of reasons. */
const BENEFIT_COLOURS: AisleColour[] = ['lagoon', 'mango', 'tomato', 'blueberry', 'rose', 'leaf'];

export function BenefitsSection({ heading, items }: TextSectionProps) {
  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <ul className="mt-5 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] sm:gap-4 lg:mt-8">
        {items.map(({ title, text }, index) => (
          <li
            key={title}
            data-aisle={BENEFIT_COLOURS[index % BENEFIT_COLOURS.length]}
            className="surface-aisle rounded-[1.75rem] p-6 lg:p-9"
          >
            <h3 className="font-title text-4xl leading-none font-black">{title}</h3>
            <p className="mt-3 max-w-prose text-lg leading-snug">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
