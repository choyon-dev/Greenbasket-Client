import type { ReactNode } from 'react';

export interface Column<Item> {
  title: string;
  render: (item: Item) => ReactNode;
  align?: 'right';
}

interface DataTableProps<Item> {
  items: Item[];
  getKey: (item: Item) => string;
  columns: Column<Item>[];
  /** The same record as a card, used where the table does not fit. */
  renderCard: (item: Item) => ReactNode;
  /** Shows the table already in a narrower place. For tables with few columns. */
  isCompact?: boolean;
}

/**
 * A table where there is room for it, and a list of cards otherwise. The width of the container
 * decides, not the width of the screen.
 */
export function DataTable<Item>({
  items,
  getKey,
  columns,
  renderCard,
  isCompact = false,
}: DataTableProps<Item>) {
  return (
    <div className="@container">
      {/* An arbitrary property, because `table` is also the name of a DaisyUI component. */}
      <table
        className={`hidden w-full text-left ${isCompact ? '@2xl:[display:table]' : '@3xl:[display:table]'}`}
      >
        <thead className="border-b border-base-300 text-sm">
          <tr>
            {columns.map(({ title, align }) => (
              <th
                key={title}
                scope="col"
                className={`px-3 pb-3 font-medium first:pl-0 last:pr-0 ${align === 'right' ? 'text-right' : ''}`}
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={getKey(item)}
              className="relative border-b border-base-300 last:border-0 hover:bg-base-200/60"
            >
              {columns.map(({ title, align, render }) => (
                <td
                  key={title}
                  className={`px-3 py-3 first:pl-0 last:pr-0 ${align === 'right' ? 'text-right' : ''}`}
                >
                  {render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className={`flex flex-col ${isCompact ? '@2xl:hidden' : '@3xl:hidden'}`}>
        {items.map((item) => (
          <li
            key={getKey(item)}
            className="relative flex flex-col gap-3 border-b border-base-300 py-4 first:pt-0 last:border-0 last:pb-0"
          >
            {renderCard(item)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Classes for the one link or button of a row. Its click area covers the whole row, while screen
 * readers and the keyboard meet a single control.
 */
export const ROW_ACTION_CLASSES = 'text-left font-semibold after:absolute after:inset-0';
