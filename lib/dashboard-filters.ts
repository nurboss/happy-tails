export function matchesSearch(
  query: string,
  fields: (string | null | undefined)[]
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => f?.toLowerCase().includes(q));
}

export function useFilteredRows<T>(
  rows: T[],
  search: string,
  getSearchFields: (row: T) => (string | null | undefined)[],
  filters: { value: string; match: (row: T) => boolean }[] = []
): T[] {
  return rows.filter((row) => {
    if (!matchesSearch(search, getSearchFields(row))) return false;
    return filters.every((f) => f.value === "all" || f.match(row));
  });
}
