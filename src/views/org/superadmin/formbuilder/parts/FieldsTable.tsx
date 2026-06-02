// src/views/org/superadmin/formbuilder/parts/FieldsTable.tsx
"use client";

import React, { useMemo } from "react";
import { ChevronUp, ChevronDown, Pencil, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import type { FieldRow, LookupBundle } from "../formbuilder.types";

export default function FieldsTable({
  rows,
  onEdit,
  onRemove,
  onChangeRows,
  lookups,
  disabled,
}: {
  rows: FieldRow[];
  onEdit: (r: FieldRow) => void;
  onRemove: (uuid: string) => void;
  onChangeRows: React.Dispatch<React.SetStateAction<FieldRow[]>>;
  lookups: LookupBundle | null;
  disabled?: boolean;
}) {
  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }, [rows]);

  const typeLabel = (k: string) => (lookups?.field_types || []).find((x) => x.key === k)?.label || k;

  const bump = (uuid: string, dir: -1 | 1) => {
    onChangeRows((prev) => {
      const list = [...prev].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      const idx = list.findIndex((x) => x.field_uuid === uuid);
      if (idx < 0) return prev;

      const j = idx + dir;
      if (j < 0 || j >= list.length) return prev;

      // swap sort_order (simple + stable)
      const a = list[idx];
      const b = list[j];
      const ao = a.sort_order || 0;
      const bo = b.sort_order || 0;
      a.sort_order = bo;
      b.sort_order = ao;

      // write back to original order array
      const map = new Map(list.map((x) => [x.field_uuid, x]));
      return prev.map((x) => map.get(x.field_uuid) || x);
    });
  };

  return (
    <div className={cn("border rounded min-h-0 flex-1 overflow-auto", disabled && "opacity-60 pointer-events-none")}>
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-background border-b">
          <tr className="text-left">
            <th className="p-2 w-[80px]">Order</th>
            <th className="p-2 w-[220px]">Name</th>
            <th className="p-2">Label</th>
            <th className="p-2 w-[160px]">Type</th>
            <th className="p-2 w-[70px]">Col</th>
            <th className="p-2 w-[90px]">Req</th>
            <th className="p-2 w-[160px]">Map</th>
            <th className="p-2 w-[140px]"></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {sorted.length === 0 ? (
            <tr>
              <td className="p-3 text-muted-foreground" colSpan={8}>
                No fields yet.
              </td>
            </tr>
          ) : (
            sorted.map((r) => (
              <tr key={r.field_uuid}>
                <td className="p-2">
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="outline" onClick={() => bump(r.field_uuid, -1)}>
                      <ChevronUp className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => bump(r.field_uuid, +1)}>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </div>
                </td>

                <td className="p-2 font-mono text-xs">{r.name || "—"}</td>
                <td className="p-2">{r.label || "—"}</td>
                <td className="p-2">{typeLabel(r.type_key)}</td>
                <td className="p-2">{r.col ?? 12}</td>
                <td className="p-2">{r.required ? "Yes" : "No"}</td>
                <td className="p-2 text-xs text-muted-foreground">
                  {r.target_table && r.target_column ? `${r.target_table}.${r.target_column}` : "—"}
                </td>

                <td className="p-2">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => onEdit(r)}>
                      <Pencil className="w-4 h-4 mr-2" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => onRemove(r.field_uuid)}>
                      <Trash2 className="w-4 h-4 mr-2" /> Remove
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
