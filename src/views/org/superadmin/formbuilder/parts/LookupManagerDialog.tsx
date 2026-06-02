// src/views/org/superadmin/formbuilder/parts/LookupManagerDialog.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import SimpleTabs from "@/compos/other/SimpleTabs";
import { http, unwrap, apiErrMsg } from "@/api/http";

type Kind =
  | "field_types"
  | "value_datatypes"
  | "record_statuses"
  | "dropdown_statuses"
  | "dropdown_modes"
  | "header_levels"
  | "note_variants";

type Row = Record<string, any>;

const API_PREFIX = "/org";
const BASE = `${API_PREFIX}/uiforms/lookups`;

export default function LookupManagerDialog({
  open,
  onOpenChange,
  onUpdated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onUpdated: () => void;
}) {
  const [active, setActive] = useState<Kind>("field_types");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ SimpleTabs wants: { title, content, showDot, key }
  const tabs = useMemo(
    () => [
      { key: "field_types", title: "Field Types" },
      { key: "value_datatypes", title: "Value Datatypes" },
      { key: "record_statuses", title: "Record Status" },
      { key: "dropdown_statuses", title: "Dropdown Status" },
      { key: "dropdown_modes", title: "Dropdown Modes" },
      { key: "header_levels", title: "Header Levels" },
      { key: "note_variants", title: "Note Variants" },
    ],
    [],
  );

  const activeIndex = useMemo(() => {
    const idx = tabs.findIndex((t) => t.key === active);
    return idx >= 0 ? idx : 0;
  }, [tabs, active]);

  const load = async (k: Kind) => {
    setLoading(true);
    try {
      const res = await http.get(`${BASE}/${k}`);
      const dto = unwrap<Row[]>(res as any);
      setRows(dto || []);
    } catch (e: any) {
      toast.error(apiErrMsg(e));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    load(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const addRow = () => setRows((p) => [{ _isNew: true }, ...p]);

  const saveAll = async () => {
    setLoading(true);
    try {
      await http.post(`${BASE}/${active}/bulk_upsert`, { rows });
      toast.success("Saved");
      await load(active);
      onUpdated();
    } catch (e: any) {
      toast.error(apiErrMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const cols = useMemo(() => {
    const defaults: string[] = [
      "key",
      "label",
      "is_active",
      "sort_order",
      "is_input",
      "is_select",
    ];
    const keys = new Set<string>();
    for (const r of rows) Object.keys(r || {}).forEach((k) => keys.add(k));
    for (const k of defaults) keys.add(k);
    return Array.from(keys).filter((k) => !k.startsWith("_"));
  }, [rows]);

  const setCell = (idx: number, key: string, val: any) => {
    setRows((p) => {
      const cp = [...p];
      cp[idx] = { ...(cp[idx] || {}), [key]: val };
      return cp;
    });
  };

  // ✅ put the table in content so SimpleTabs can render it
  const tableContent = (
    <div className="border p-2 rounded overflow-auto max-h-[65vh]">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-background border-b">
          <tr>
            {cols.map((c) => (
              <th key={c} className="p-2 text-left whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length === 0 ? (
            <tr>
              <td className="p-3 text-muted-foreground" colSpan={cols.length}>
                No rows.
              </td>
            </tr>
          ) : (
            rows.map((r, idx) => (
              <tr key={idx}>
                {cols.map((c) => {
                  const v = r?.[c];
                  const isBool =
                    typeof v === "boolean" ||
                    c === "is_active" ||
                    c === "is_input" ||
                    c === "is_select";
                  const isNum = typeof v === "number" || c === "sort_order";
                  return (
                    <td key={c} className="p-2">
                      {isBool ? (
                        <input
                          type="checkbox"
                          checked={!!v}
                          onChange={(e) => setCell(idx, c, e.target.checked)}
                        />
                      ) : (
                        <input
                          className="w-full border rounded px-2 py-1 bg-background"
                          value={v ?? ""}
                          onChange={(e) =>
                            setCell(
                              idx,
                              c,
                              isNum
                                ? Number(e.target.value || 0)
                                : e.target.value,
                            )
                          }
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const tabsForRender = useMemo(
    () =>
      tabs.map((t) => ({
        key: t.key,
        title: t.title,
        showDot: false,
        content: tableContent,
      })),
    [tabs, tableContent],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[96vw] max-h-[90vh] min-w-[96vw] min-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Lookups</DialogTitle>
        </DialogHeader>

          <SimpleTabs
            tabs={tabsForRender as any}
            activeIndex={activeIndex}
            onTabChange={(idx) => {
              const key = (tabs[idx]?.key ?? "field_types") as Kind;
              setActive(key);
            }}
          />

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button variant="outline" onClick={addRow} disabled={loading}>
            Add
          </Button>
          <Button onClick={saveAll} disabled={loading}>
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
