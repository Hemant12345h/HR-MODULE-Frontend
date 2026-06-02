// erp-frontend/src/compos/other/selectOptions.ts
import type { SmartOption } from "@/compos/other/SmartSelect";

export const withAll = (
  list: readonly string[],
  all: SmartOption = { label: "All", value: "ALL" }
): SmartOption[] => [all, ...list.map((x) => ({ label: x, value: x }))];

export const withAllFrom = <T,>(
  list: readonly T[],
  map: (t: T) => SmartOption,
  all: SmartOption = { label: "All", value: "ALL" }
): SmartOption[] => [all, ...list.map(map)];
