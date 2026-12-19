import { Logo } from '@/features/store/logo';
import { useStore } from '@/features/store/use-store';

/** Shows only details that the administrator entered in the store settings. */
export function SiteFooter() {
  const { data: store } = useStore();
  const details = store
    ? [store.contact.address, store.contact.phone, store.contact.email, store.businessHours]
    : [];

  return (
    <footer className="bg-neutral text-neutral-content">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10">
        <Logo />
        {details.map((detail) => detail && <p key={detail}>{detail}</p>)}
        {store && (
          <p className="text-sm">
            © {new Date().getFullYear()} {store.storeName}
          </p>
        )}
      </div>
    </footer>
  );
}
