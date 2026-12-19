import { PageTitle } from '@/features/store/page-title';

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <PageTitle title={title} />
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-base-content/75">{description}</p>
    </div>
  );
}
