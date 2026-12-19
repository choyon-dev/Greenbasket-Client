import { ErrorNotice } from '@/components/error-notice';
import { useHomePage } from '@/features/content/use-home-page';
import { PageTitle } from '@/features/store/page-title';

export function HomePage() {
  const { data: home, error, refetch } = useHomePage();
  const slide = home?.heroSlides[0];

  return (
    <section className="bg-base-200">
      <PageTitle title="Home" />
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        {slide ? (
          <>
            <h1 className="max-w-2xl text-4xl font-bold sm:text-6xl">{slide.heading}</h1>
            <p className="mt-6 max-w-xl text-lg">{slide.text}</p>
          </>
        ) : error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <div role="status" aria-label="Loading the home page">
            <div className="h-28 max-w-2xl skeleton" />
            <div className="mt-6 h-12 max-w-xl skeleton" />
          </div>
        )}
      </div>
    </section>
  );
}
