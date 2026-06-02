// src\compos\other\ResponsiveDataTable.tsx

"use client";

import React, {
  type ReactNode,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

// shadcn
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

// lucide
import { ArrowDown, ArrowUp, ChevronsUpDown, Check } from "lucide-react";

/** ✅ allow "a.b.c" OR (row)=>value */
type Path = string;
type Getter<T> = (row: T) => any;
type ValSpec<T> = Path | Getter<T>;

function getVal<T>(row: T, spec: ValSpec<T>) {
  if (!spec) return "";
  if (typeof spec === "function") return spec(row);
  if (typeof spec !== "string") return "";

  return spec
    .split(".")
    .reduce((acc: any, k: string) => (acc == null ? "" : acc[k]), row as any);
}

function asText(v: any) {
  if (v == null) return "";
  return String(v);
}

function isNumLike(v: any) {
  if (v == null) return false;
  if (typeof v === "number") return Number.isFinite(v);
  const s = String(v).trim();
  if (!s) return false;
  return !Number.isNaN(Number(s));
}

function isDateLike(v: any) {
  if (v == null) return false;
  if (v instanceof Date && !isNaN(v.getTime())) return true;
  const s = String(v).trim();
  if (!s) return false;
  const d = s.includes("T") ? new Date(s) : new Date(`${s}T00:00:00`);
  return !isNaN(d.getTime());
}

function toDateMs(v: any) {
  if (v instanceof Date) return v.getTime();
  const s = String(v || "").trim();
  const d = s.includes("T") ? new Date(s) : new Date(`${s}T00:00:00`);
  return d.getTime();
}

function compareValues(a: any, b: any) {
  // dates first if both date-like
  if (isDateLike(a) && isDateLike(b)) {
    const da = toDateMs(a);
    const db = toDateMs(b);
    if (da < db) return -1;
    if (da > db) return 1;
    return 0;
  }

  // numbers if both number-like
  if (isNumLike(a) && isNumLike(b)) {
    const na = Number(a);
    const nb = Number(b);
    if (na < nb) return -1;
    if (na > nb) return 1;
    return 0;
  }

  const sa = asText(a).toLowerCase();
  const sb = asText(b).toLowerCase();
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

export type RdtAction<T> = {
  key: string;
  label: string;
  icon?: LucideIcon;
  type?: "icon" | "button";
  variant?: "default" | "outline";
  className?: string;
  show?: (row: T) => boolean;
  onClick: (row: T) => void;
};

type SortOpt<T> = { label: string; value: ValSpec<T> };

type SortableExtras<T> = {
  /** ✅ enable sorting for custom columns etc */
  sortOptions?: SortOpt<T>[];
};

export type RdtColumn<T> =
  | ({
      key: string;
      header: ReactNode;
      label: string;
      kind: "index";
      thClassName?: string;
      tdClassName?: string;
    } & SortableExtras<T>)
  | ({
      key: string;
      header: ReactNode;
      label: string;
      kind: "twoLine";
      primary: ValSpec<T>;
      secondary?: ValSpec<T>[];
      secondarySep?: string;
      primaryClassName?: string;
      secondaryClassName?: string;
      thClassName?: string;
      tdClassName?: string;
    } & SortableExtras<T>)
  | ({
      key: string;
      header: ReactNode;
      label: string;
      kind: "shiftBlock";
      inPath: ValSpec<T>;
      outPath: ValSpec<T>;
      sub?: ValSpec<T>[];
      subSep?: string;
      thClassName?: string;
      tdClassName?: string;
    } & SortableExtras<T>)
  | ({
      key: string;
      header: ReactNode;
      label: string;
      kind: "statusPill";
      value: ValSpec<T>;
      remark?: ValSpec<T>;
      tone?: (status: string) => string;
      thClassName?: string;
      tdClassName?: string;
    } & SortableExtras<T>)
  | ({
      key: string;
      header: ReactNode;
      label: string;
      kind: "custom";
      render: (row: T, idx: number) => ReactNode;
      thClassName?: string;
      tdClassName?: string;
    } & SortableExtras<T>)
  | ({
      key: string;
      header: ReactNode;
      label: string;
      kind: "actions";
      thClassName?: string;
      tdClassName?: string;
    } & SortableExtras<T>);

type Props<T> = {
  rows: T[];
  columns: RdtColumn<T>[];
  actions?: RdtAction<T>[];
  rowKey: (row: T, idx: number) => string;
  rowClassName?: (row: T, idx: number) => string;
  rowStyle?: (row: T, idx: number) => CSSProperties | undefined;
  emptyText?: string;
  className?: string;
  onRowClick?: (row: T, idx: number) => void;

  stickyHeader?: boolean;
  maxHeight?: number | string;
  scrollAreaClassName?: string;

  showSerial?: boolean;
};

type SortDir = "asc" | "desc";
type SortChoice<T> = {
  id: string;
  colKey: string;
  label: string;
  get: (row: T) => any;
};

type SortState<T> = {
  choiceId: string;
  dir: SortDir;
  get: (row: T) => any;
};

function headerText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  return "";
}

export default function ResponsiveDataTable<T>({
  rows,
  columns,
  actions = [],
  rowKey,
  rowClassName,
  rowStyle,
  emptyText = "No items.",
  className,
  onRowClick,

  stickyHeader = true,
  maxHeight,
  scrollAreaClassName,

  showSerial = false,
}: Props<T>) {
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState<SortState<T> | null>(null);

  const finalColumns = useMemo<RdtColumn<T>[]>(() => {
    if (!showSerial) return columns;

    const serialCol: RdtColumn<T> = {
      key: "__serial",
      header: "S.No",
      label: "S.No",
      kind: "custom",
      thClassName: "w-[70px] text-center",
      tdClassName: "text-center font-semibold",
      render: (_row: T, idx: number) => idx + 1,
    };

    return [serialCol, ...columns];
  }, [columns, showSerial]);

  const sortChoices = useMemo<SortChoice<T>[]>(() => {
    const out: SortChoice<T>[] = [];

    for (const c of finalColumns) {
      if (c.kind === "actions" || c.kind === "index") continue;

      const baseHeader = headerText(c.header) || c.label || c.key;

      // ✅ custom declared sort options always included
      if (c.sortOptions?.length) {
        c.sortOptions.forEach((opt, i) => {
          out.push({
            id: `${c.key}__custom_${i}`,
            colKey: c.key,
            label: `${baseHeader} • ${opt.label}`,
            get: (row: T) => getVal(row, opt.value),
          });
        });
      }

      // auto options for built-in kinds
      if (c.kind === "twoLine") {
        out.push({
          id: `${c.key}__primary`,
          colKey: c.key,
          label: `${baseHeader} • Primary`,
          get: (row: T) => getVal(row, c.primary),
        });

        (c.secondary || []).forEach((spec, i) => {
          out.push({
            id: `${c.key}__secondary_${i}`,
            colKey: c.key,
            label: `${baseHeader} • Secondary ${i + 1}`,
            get: (row: T) => getVal(row, spec),
          });
        });
      }

      if (c.kind === "shiftBlock") {
        out.push({
          id: `${c.key}__in`,
          colKey: c.key,
          label: `${baseHeader} • In`,
          get: (row: T) => getVal(row, c.inPath),
        });
        out.push({
          id: `${c.key}__out`,
          colKey: c.key,
          label: `${baseHeader} • Out`,
          get: (row: T) => getVal(row, c.outPath),
        });
      }

      if (c.kind === "statusPill") {
        out.push({
          id: `${c.key}__status`,
          colKey: c.key,
          label: `${baseHeader} • Status`,
          get: (row: T) => getVal(row, c.value),
        });
        if (c.remark) {
          out.push({
            id: `${c.key}__remark`,
            colKey: c.key,
            label: `${baseHeader} • Remark`,
            get: (row: T) => getVal(row, c.remark!),
          });
        }
      }
    }

    return out;
  }, [finalColumns]);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;

    const dirMul = sort.dir === "asc" ? 1 : -1;

    return rows
      .map((r, i) => ({ r, i }))
      .sort((a, b) => {
        const av = sort.get(a.r);
        const bv = sort.get(b.r);
        const c = compareValues(av, bv);
        if (c !== 0) return c * dirMul;
        return a.i - b.i; // stable
      })
      .map((x) => x.r);
  }, [rows, sort]);

  const sortIndicatorForHeader = (colKey: string) => {
    if (!sort) return null;
    const choice = sortChoices.find((x) => x.id === sort.choiceId);
    if (!choice || choice.colKey !== colKey) return null;

    return sort.dir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
    );
  };

  const applySort = (choice: SortChoice<T>) => {
    setSort((prev) => {
      if (!prev || prev.choiceId !== choice.id) {
        return { choiceId: choice.id, dir: "asc", get: choice.get };
      }
      return {
        choiceId: choice.id,
        dir: prev.dir === "asc" ? "desc" : "asc",
        get: choice.get,
      };
    });
    setSortOpen(false);
  };

  const renderCell = (c: RdtColumn<T>, row: T, idx: number) => {
    if (c.kind === "index") return idx + 1;

    if (c.kind === "twoLine") {
      const prim = asText(getVal(row, c.primary)) || "—";
      const secParts = (c.secondary || [])
        .map((p) => asText(getVal(row, p)))
        .filter(Boolean);

      return (
        <>
          <div className={cn("font-semibold text-[12px]", c.primaryClassName)}>
            {prim}
          </div>
          {secParts.length ? (
            <div
              className={cn(
                "text-[11px] text-muted-foreground",
                c.secondaryClassName,
              )}
            >
              {secParts.join(c.secondarySep || " • ")}
            </div>
          ) : null}
        </>
      );
    }

    if (c.kind === "shiftBlock") {
      const inV = asText(getVal(row, c.inPath)) || "—";
      const outV = asText(getVal(row, c.outPath)) || "—";
      const sub = (c.sub || [])
        .map((p) => asText(getVal(row, p)) || "—")
        .filter(Boolean);

      return (
        <>
          <div className="text-[12px]">
            {inV} → {outV}
          </div>
          {sub.length ? (
            <div className="text-[11px] text-muted-foreground">
              {sub.join(c.subSep || " • ")}
            </div>
          ) : null}
        </>
      );
    }

    if (c.kind === "statusPill") {
      const st = asText(getVal(row, c.value)) || "—";
      const remark = c.remark ? asText(getVal(row, c.remark)) : "";

      return (
        <>
          <span
            className={cn(
              "border px-2 py-[2px] rounded-none text-[11px]",
              c.tone
                ? c.tone(st)
                : "border-border text-muted-foreground bg-[hsl(var(--card))]",
            )}
          >
            {st.toUpperCase()}
          </span>
          {remark ? (
            <div className="mt-1 text-[11px] text-muted-foreground truncate">
              {remark}
            </div>
          ) : null}
        </>
      );
    }

    if (c.kind === "custom") return c.render(row, idx);

    const visible = actions.filter((a) => (a.show ? a.show(row) : true));

    return (
      <div
        className="flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        {visible.map((a) => {
          const Icon = a.icon;
          const type = a.type || (Icon ? "icon" : "button");

          if (type === "icon" && Icon) {
            return (
              <IconButton
                key={a.key}
                title={a.label}
                onClick={() => a.onClick(row)}
                disabled={false}
              >
                <Icon className="w-4 h-4" />
              </IconButton>
            );
          }

          return (
            <Button
              key={a.key}
              variant={a.variant || "outline"}
              className={cn("h-7 px-2 rounded-none text-xs", a.className)}
              onClick={(e) => {
                e.stopPropagation();
                a.onClick(row);
              }}
            >
              {Icon ? <Icon className="h-4 w-4 mr-1" /> : null}
              {a.label}
            </Button>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className={cn(
        "border rounded-none overflow-hidden bg-[hsl(var(--card))] flex flex-col h-full min-h-0",
        className,
      )}
    >
      <div
        className={cn("flex-1 min-h-0 overflow-auto", scrollAreaClassName)}
        style={maxHeight != null ? { maxHeight } : undefined}
      >
        <table className="sd-rtable w-full text-xs">
          <thead
            className={cn(
              "bg-[hsl(var(--card))]",
              stickyHeader && "sticky top-0 z-20",
            )}
          >
            <tr className="border-b">
              {finalColumns.map((c) => {
                const isSerial = c.key === "__serial";

                return (
                  <th
                    key={c.key}
                    className={cn(
                      "text-left font-semibold p-2",
                      stickyHeader && "bg-[hsl(var(--card))]",
                      c.thClassName,
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-0",
                        isSerial ? "justify-center" : "justify-start",
                      )}
                    >
                      {isSerial ? (
                        <Popover open={sortOpen} onOpenChange={setSortOpen}>
                          <PopoverTrigger asChild>
                            <button
                              type="button"
                              className="inline-flex items-center justify-center h-6 w-6 rounded-none hover:bg-muted"
                              onClick={(e) => e.stopPropagation()}
                              title="Sort"
                            >
                              <ChevronsUpDown className="h-4 w-4" />
                            </button>
                          </PopoverTrigger>

                          <PopoverContent
                            className="p-0 w-[340px] rounded-none"
                            align="start"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Command>
                              <CommandInput placeholder="Search column..." />
                              <CommandList>
                                <CommandEmpty>No options.</CommandEmpty>
                                <CommandGroup heading="Sort by">
                                  {sortChoices.map((opt) => {
                                    const selected = sort?.choiceId === opt.id;
                                    return (
                                      <CommandItem
                                        key={opt.id}
                                        value={opt.label}
                                        onSelect={() => applySort(opt)}
                                        className={cn(
                                          "rounded-none",
                                          "hover:text-white data-[selected=true]:text-white",
                                          selected && "text-white",
                                        )}
                                      >
                                        <span className="mr-2 inline-flex w-4">
                                          {selected ? (
                                            <Check className="h-4 w-4 text-white" />
                                          ) : null}
                                        </span>

                                        <span className="flex-1 text-sm">
                                          {opt.label}
                                        </span>

                                        {selected ? (
                                          sort?.dir === "asc" ? (
                                            <ArrowUp className="h-4 w-4 text-white" />
                                          ) : (
                                            <ArrowDown className="h-4 w-4 text-white" />
                                          )
                                        ) : null}
                                      </CommandItem>
                                    );
                                  })}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          {sortIndicatorForHeader(c.key)}
                          <span>{c.header}</span>
                        </span>
                      )}

                      {isSerial ? (
                        <span className="font-semibold">{c.header}</span>
                      ) : null}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {sortedRows.map((r, idx) => (
              <tr
                key={rowKey(r, idx)}
                onClick={() => onRowClick?.(r, idx)}
                style={rowStyle?.(r, idx)}
                className={cn(
                  "sd-rtable__row border-b hover:bg-[hsl(var(--accent))]/20",
                  onRowClick ? "cursor-pointer" : "",
                  rowClassName?.(r, idx),
                )}
              >
                {finalColumns.map((c) => (
                  <td
                    key={c.key}
                    className={cn("p-2", c.tdClassName)}
                    data-label={c.label}
                  >
                    {renderCell(c, r, idx)}
                  </td>
                ))}
              </tr>
            ))}

            {!sortedRows.length ? (
              <tr>
                <td
                  colSpan={finalColumns.length}
                  className="p-6 text-center text-xs text-muted-foreground"
                >
                  {emptyText}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
