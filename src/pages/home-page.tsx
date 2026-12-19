import { PageTitle } from '@/features/store/page-title';

export function HomePage() {
  return (
    <section className="bg-base-200">
      <PageTitle title="Home" />
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <h1 className="max-w-2xl text-4xl font-bold sm:text-6xl">
          Your weekly groceries, in one basket.
        </h1>
        <p className="mt-6 max-w-xl text-lg">
          Rice, vegetables, fish and everyday essentials, delivered to your door. Our shelves are
          being stocked, and the shop opens here soon.
        </p>
      </div>
    </section>
  );
}
