import type { HomeSection } from '@/features/content/use-home-page';
import { FeaturedSection } from './featured-section';
import { OffersSection } from './offers-section';
import { ReviewsSection } from './reviews-section';
import { BenefitsSection, StepsSection } from './text-sections';

/** A new kind of section needs one more line here. */
export function HomeSectionView({ section }: { section: HomeSection }) {
  const { heading } = section;
  switch (section.key) {
    case 'featured':
      return <FeaturedSection heading={heading} items={section.items} />;
    case 'offers':
      return <OffersSection heading={heading} items={section.items} />;
    case 'order_steps':
      return <StepsSection heading={heading} items={section.items} />;
    case 'benefits':
      return <BenefitsSection heading={heading} items={section.items} />;
    case 'reviews':
      return <ReviewsSection heading={heading} items={section.items} summary={section.summary} />;
    case 'assistant':
      // Follows together with the chat (step S10 of the shop plan).
      return null;
  }
}
