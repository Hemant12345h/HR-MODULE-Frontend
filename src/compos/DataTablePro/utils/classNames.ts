// DataTablePro/utils/classNames.ts

/**
 * Simple & fast className combiner.
 * Filters falsy values and merges strings.
 *
 * Usage:
 *   classNames("p-2", condition && "bg-red")
 */
export function classNames(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
