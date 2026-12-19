import { NavLink } from 'react-router';

interface TabLinksProps {
  label: string;
  links: { to: string; text: string }[];
}

/** Links between pages that belong together. */
export function TabLinks({ label, links }: TabLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-1">
        {links.map(({ to, text }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className="block rounded-full px-4 py-2 font-medium transition-colors hover:bg-base-100 aria-[current=page]:bg-neutral aria-[current=page]:text-neutral-content"
            >
              {text}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
