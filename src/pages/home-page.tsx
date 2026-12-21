import { m } from 'motion/react';
import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { useHomePage } from '@/features/content/use-home-page';
import { AisleScreen, AisleScreenSkeleton } from '@/features/home/aisle-screen';
import { HomeSectionView } from '@/features/home/home-sections';
import { WIDTH } from '@/features/home/section-heading';
import { PageTitle } from '@/features/store/page-title';
import { useStore } from '@/features/store/use-store';

/** The top of a shop that has nothing in stock yet. */
function PlainWelcome() {
  const { data: store } = useStore();
  return (
    <div className={`${WIDTH} pt-10`}>
      <h1 className="font-title text-[clamp(3.5rem,12vw,9rem)] leading-[0.85] font-black break-words">
        {store?.storeName ?? 'Welcome'}
      </h1>
      {store?.shortDescription && <p className="mt-4 text-lg">{store.shortDescription}</p>}
      <Link to="/shop" className="btn mt-6 btn-primary">
        Shop now
      </Link>
    </div>
  );
}

/** Everything on this page comes from the dashboard: aisles, texts, and the order of sections. */
export function HomePage() {
  const { data: home, error, refetch } = useHomePage();
  const [firstAisle, ...otherAisles] = home?.aisles ?? [];

  return (
    <>
      <PageTitle title="Home" />
      {home ? (
        <>
          {firstAisle ? (
            <AisleScreen aisles={[firstAisle, ...otherAisles]} slideSettings={home.aisleSlides} />
          ) : (
            <PlainWelcome />
          )}
          <div className="flex flex-col gap-16 py-16 lg:gap-24 lg:py-24">
            {home.sections.map((section) => (
              // Each section rises a little into place once. Only the position moves, never the
              // opacity, so nothing is ever hidden, and reduced motion keeps it still.
              <m.div
                key={section.key}
                initial={{ y: 24 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
              >
                <HomeSectionView section={section} />
              </m.div>
            ))}
          </div>
        </>
      ) : error ? (
        <div className="mx-auto w-full max-w-lg px-4 py-24">
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        </div>
      ) : (
        <AisleScreenSkeleton />
      )}
    </>
  );
}
