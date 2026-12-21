import { PageTitle } from '@/features/store/page-title';

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <PageTitle title={title} />
      <h1 className="font-title text-[clamp(2.75rem,8vw,4rem)] leading-[0.9] font-black">
        {title}
      </h1>
      <p className="mt-3 text-lg text-base-content/75">{description}</p>
    </div>
  );
}
