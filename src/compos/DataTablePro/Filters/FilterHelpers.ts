// DataTablePro/Filters/FilterHelpers.ts

/**
 * Ensures empty filters are removed before sending to backend.
 */
export function normalizeFilters(filters: Record<string, string>) {
  const normalized: Record<string, string> = {};

  for (const key in filters) {
    const val = filters[key];
    if (val && val.trim() !== "") {
      normalized[key] = val.trim();
    }
  }

  return normalized;
}

/**
 * Updates/sets a filter for a specific column.
 */
export function applyColumnFilter(
  filters: Record<string, string>,
  colKey: string,
  value: string
) {
  const newFilters = { ...filters };

  if (!value || value.trim() === "") {
    delete newFilters[colKey];
  } else {
    newFilters[colKey] = value.trim();
  }

  return normalizeFilters(newFilters);
}

/**
 * Removes a filter completely.
 */
export function clearColumnFilter(
  filters: Record<string, string>,
  colKey: string
) {
  const newFilters = { ...filters };
  delete newFilters[colKey];
  return normalizeFilters(newFilters);
}

/**
 * Returns true if this column currently has any filter.
 */
export function isColumnFiltered(
  filters: Record<string, string>,
  colKey: string
) {
  return Boolean(filters[colKey]);
}

/**
 * Combines search, filters, sorting into a single backend payload.
 */
export function buildQueryParams({
  page,
  pageSize,
  search,
  sortCol,
  sortDir,
  filters,
  tabledata,
}: {
  page: number;
  pageSize: number;
  search: string;
  sortCol: string;
  sortDir: "asc" | "desc" | "";
  filters: Record<string, string>;
  tabledata: Record<string, unknown>;
}) {
  return {
    page,
    pageSize,
    search,
    sort: sortCol,
    order: sortDir,
    filters: JSON.stringify(normalizeFilters(filters)),
    tabledata: JSON.stringify(tabledata),
  };
}
