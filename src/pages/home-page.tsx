import { ErrorNotice } from '@/components/error-notice';
import { useHomePage } from '@/features/content/use-home-page';
import { FirstScreen, FirstScreenSkeleton } from '@/features/home/first-screen';
import { HomeSectionView } from '@/features/home/home-sections';
import { PageTitle } from '@/features/store/page-title';

/** Everything on this page comes from the dashboard: texts, products, and the order of sections. */
export function HomePage() {
  const { data: home, error, refetch } = useHomePage();

  return (
    <>
      <PageTitle title="Home" />
      {home ? (
        <>
          <FirstScreen slides={home.heroSlides} products={home.bagProducts} />
          {/* Sections with a full background touch the green above or below. Others need a distance. */}
          <div
            className={`flex flex-col gap-14 lg:gap-20 ${home.sections[0]?.key === 'categories' ? '' : 'pt-14'} ${home.sections.at(-1)?.key === 'benefits' ? '' : 'pb-16'}`}
          >
            {home.sections.map((section, index) => (
              <HomeSectionView key={section.key} section={section} isFirst={index === 0} />
            ))}
          </div>
        </>
      ) : error ? (
        <div className="mx-auto w-full max-w-lg px-4 py-24">
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        </div>
      ) : (
        <FirstScreenSkeleton />
      )}
    </>
  );
}
