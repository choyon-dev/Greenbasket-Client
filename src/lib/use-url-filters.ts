import { useSearchParams } from 'react-router';

type Changes<Name extends string> = Partial<Record<Name, string>>;

/**
 * Keeps filters, the page number and the open record in the URL. Refresh, the back button and
 * shared links then show the same list.
 */
export function useUrlFilters<Name extends string>(names: readonly Name[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  function update(changes: Record<string, string | undefined>, options: { replace: boolean }) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value);
        else next.delete(name);
      }
      return next;
    }, options);
  }

  const filters = Object.fromEntries(
    names.map((name) => [name, searchParams.get(name) ?? '']),
  ) as Record<Name, string>;

  return {
    filters,
    page: Math.max(1, Number.parseInt(searchParams.get('page') ?? '', 10) || 1),
    /** Another filter starts again at the first page. */
    changeFilters: (changes: Changes<Name>) =>
      update({ ...changes, page: undefined }, { replace: true }),
    clearFilters: () =>
      update(
        { ...Object.fromEntries(names.map((name) => [name, undefined])), page: undefined },
        { replace: true },
      ),
    changePage: (page: number) =>
      update({ page: page > 1 ? String(page) : undefined }, { replace: false }),
    openId: searchParams.get('open'),
    open: (id: string) => update({ open: id }, { replace: false }),
    close: () => update({ open: undefined }, { replace: true }),
  };
}
