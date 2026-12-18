import { Logo } from '@/components/logo';

export function SiteFooter() {
  return (
    <footer className="bg-neutral text-neutral-content">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10">
        <Logo />
        <p className="max-w-md">An online grocery store for Bangladesh.</p>
        <p className="text-sm">© {new Date().getFullYear()} GreenBasket. Demo project.</p>
      </div>
    </footer>
  );
}
