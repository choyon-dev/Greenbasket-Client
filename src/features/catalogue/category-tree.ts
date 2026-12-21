/** Three levels: an aisle, a shelf in it, and a part of the shelf. The server holds the same rule. */
export const MAX_CATEGORY_DEPTH = 3;

interface TreeItem {
  id: string;
  parentId: string | null;
}

export type Placed<Item> = Item & { depth: number };

/**
 * The categories in the order of the tree: each parent before its children, which keep the order
 * the server sent. `depth` is 1 at the top.
 */
export function sortAsTree<Item extends TreeItem>(items: Item[]): Placed<Item>[] {
  const known = new Set(items.map(({ id }) => id));
  const childrenOf = (parentId: string | null) =>
    items.filter((item) =>
      parentId === null
        ? item.parentId === null || !known.has(item.parentId)
        : item.parentId === parentId,
    );
  const place = (parentId: string | null, depth: number): Placed<Item>[] =>
    childrenOf(parentId).flatMap((item) => [{ ...item, depth }, ...place(item.id, depth + 1)]);
  return place(null, 1);
}

/** The category and everything inside it. */
export function getBranchIds(rootId: string, items: TreeItem[]): string[] {
  const inside = items.filter(({ parentId }) => parentId === rootId);
  return [rootId, ...inside.flatMap(({ id }) => getBranchIds(id, items))];
}

/** Levels from this category down to its deepest child: 1 without children. */
export function getBranchHeight(rootId: string, items: TreeItem[]): number {
  const inside = items.filter(({ parentId }) => parentId === rootId);
  return 1 + Math.max(0, ...inside.map(({ id }) => getBranchHeight(id, items)));
}

/** "Rice & Grains › Rice › Basmati Rice", for pickers. */
export function getTreeLabel<Item extends TreeItem & { name: string }>(
  item: Item,
  items: Item[],
): string {
  const parent = items.find(({ id }) => id === item.parentId);
  return parent ? `${getTreeLabel(parent, items)} › ${item.name}` : item.name;
}

/** The categories above this one, from the top down. */
export function getAncestors<Item extends TreeItem>(item: Item, items: Item[]): Item[] {
  const parent = items.find(({ id }) => id === item.parentId);
  return parent ? [...getAncestors(parent, items), parent] : [];
}

/** The web address of the page of a category, from its `path` such as `rice-grains/rice`. */
export const getCategoryPath = (path: string) => `/shop/${path}`;
