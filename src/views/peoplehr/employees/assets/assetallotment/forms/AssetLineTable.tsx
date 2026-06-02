// peoplehr/employees/assets/assetallotment/forms/AssetLineTable.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
} from "@/components/ui/command";
import { Check, ChevronDown, Plus, Trash2 } from "lucide-react";

export type AssetLine = {
  _id: string;

  assetTag: string;
  assetName: string; // ✅ disabled
  category: string;
  serialNo: string;

  conditionOnIssue: string;
  issuedOn: string;
  expectedReturn: string;

  // return
  returnedOn?: string;
  conditionOnReturn?: string;

  remarks?: string;
};

export const ASSET_MASTER = [
  { tag: "LTP-0021", name: "Laptop - Dell", category: "Laptop", serialNo: "SN-8Y2K" },
  { tag: "PHN-0109", name: "Phone - Samsung", category: "Phone", serialNo: "SN-PH22" },
  { tag: "IDC-0911", name: "ID Card", category: "ID", serialNo: "—" },
  { tag: "PPE-1102", name: "Safety Helmet", category: "PPE", serialNo: "—" },
  { tag: "MON-0007", name: "Monitor - LG 24", category: "Other", serialNo: "SN-M24" },
];

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `a_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

type Mode = "issue" | "return";

type Props = {
  mode: Mode;
  issueDate: string;
  dueDate: string;

  rows: AssetLine[];
  onChange: (rows: AssetLine[]) => void;
};

export default function AssetLineTable({ mode, issueDate, dueDate, rows, onChange }: Props) {
  const assets = useMemo(() => ASSET_MASTER, []);

  const addRow = () => {
    const m = assets[0];
    onChange([
      ...rows,
      {
        _id: uid(),
        assetTag: m.tag,
        assetName: m.name,
        category: m.category,
        serialNo: m.serialNo,
        conditionOnIssue: "Good",
        issuedOn: issueDate || "",
        expectedReturn: dueDate || "",
        returnedOn: "",
        conditionOnReturn: "",
        remarks: "",
      },
    ]);
  };

  const removeRow = (id: string) => onChange(rows.filter((r) => r._id !== id));

  const patch = (id: string, p: Partial<AssetLine>) => {
    onChange(rows.map((r) => (r._id === id ? { ...r, ...p } : r)));
  };

  const selectAsset = (id: string, tag: string) => {
    const m = assets.find((x) => x.tag === tag);
    if (!m) return;

    patch(id, {
      assetTag: m.tag,
      assetName: m.name,
      category: m.category,
      serialNo: m.serialNo,
    });
  };

  return (
    <div className="border bg-[hsl(var(--card))] rounded-none">
      <div className="px-3 py-2 border-b flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold">{mode === "return" ? "Assets (Return)" : "Assets (Issue)"}</div>
          <div className="text-[11px] text-muted-foreground">
            Asset Tag is searchable. Name auto-fills and stays read-only.
          </div>
        </div>

        <Button variant="outline" className="rounded-none h-7 text-[11px]" onClick={addRow}>
          <Plus className="w-4 h-4 mr-1" />
          Add
        </Button>
      </div>

      <div className="p-3 overflow-auto">
        <table className="w-full border-collapse text-xs min-w-[1100px]">
          <thead>
            <tr className="border-b bg-[hsl(var(--background))]">
              <th className="text-left p-2 w-[60px]">S.No</th>
              <th className="text-left p-2 w-[200px]">Asset Tag</th>
              <th className="text-left p-2 min-w-[260px]">Asset Name</th>
              <th className="text-left p-2 w-[140px]">Category</th>
              <th className="text-left p-2 w-[160px]">Serial</th>
              <th className="text-left p-2 w-[160px]">Condition (Issue)</th>
              <th className="text-left p-2 w-[140px]">Issued On</th>
              <th className="text-left p-2 w-[160px]">Expected Return</th>
              {mode === "return" ? (
                <>
                  <th className="text-left p-2 w-[140px]">Returned On</th>
                  <th className="text-left p-2 w-[160px]">Condition (Return)</th>
                </>
              ) : null}
              <th className="text-left p-2 min-w-[220px]">Remarks</th>
              <th className="text-right p-2 w-[90px]">Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r, idx) => (
              <tr key={r._id} className="border-b">
                <td className="p-2">{idx + 1}</td>

                {/* ✅ searchable dropdown */}
                <td className="p-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "w-full border px-2 py-1 rounded-none text-left text-xs",
                          "bg-[hsl(var(--background))] inline-flex items-center justify-between gap-2"
                        )}
                      >
                        <span className="truncate">{r.assetTag || "Select asset..."}</span>
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </PopoverTrigger>

                    <PopoverContent className="p-0 rounded-none w-[360px]" align="start">
                      <Command>
                        <CommandInput placeholder="Search asset tag / name..." />
                        <CommandEmpty>No assets found.</CommandEmpty>
                        <CommandGroup>
                          {assets.map((a) => (
                            <CommandItem
                              key={a.tag}
                              value={`${a.tag} ${a.name}`}
                              onSelect={() => selectAsset(r._id, a.tag)}
                            >
                              <Check className={cn("mr-2 h-4 w-4", r.assetTag === a.tag ? "opacity-100" : "opacity-0")} />
                              <div className="min-w-0">
                                <div className="text-xs font-medium">{a.tag}</div>
                                <div className="text-[11px] text-muted-foreground truncate">{a.name}</div>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </td>

                {/* ✅ name disabled */}
                <td className="p-2">
                  <input
                    value={r.assetName || ""}
                    disabled
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--muted))] text-muted-foreground"
                  />
                </td>

                <td className="p-2">
                  <input
                    value={r.category || ""}
                    disabled
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--muted))] text-muted-foreground"
                  />
                </td>

                <td className="p-2">
                  <input
                    value={r.serialNo || ""}
                    disabled
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--muted))] text-muted-foreground"
                  />
                </td>

                <td className="p-2">
                  <input
                    value={r.conditionOnIssue || ""}
                    onChange={(e) => patch(r._id, { conditionOnIssue: e.target.value })}
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--background))]"
                  />
                </td>

                <td className="p-2">
                  <input
                    value={r.issuedOn || ""}
                    onChange={(e) => patch(r._id, { issuedOn: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--background))]"
                  />
                </td>

                <td className="p-2">
                  <input
                    value={r.expectedReturn || ""}
                    onChange={(e) => patch(r._id, { expectedReturn: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--background))]"
                  />
                </td>

                {mode === "return" ? (
                  <>
                    <td className="p-2">
                      <input
                        value={r.returnedOn || ""}
                        onChange={(e) => patch(r._id, { returnedOn: e.target.value })}
                        placeholder="YYYY-MM-DD"
                        className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <input
                        value={r.conditionOnReturn || ""}
                        onChange={(e) => patch(r._id, { conditionOnReturn: e.target.value })}
                        placeholder="Good / Damaged"
                        className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--background))]"
                      />
                    </td>
                  </>
                ) : null}

                <td className="p-2">
                  <input
                    value={r.remarks || ""}
                    onChange={(e) => patch(r._id, { remarks: e.target.value })}
                    className="w-full border px-2 py-1 rounded-none text-xs bg-[hsl(var(--background))]"
                    placeholder="Optional"
                  />
                </td>

                <td className="p-2 text-right">
                  <Button
                    variant="outline"
                    className="rounded-none h-7 px-2"
                    onClick={() => removeRow(r._id)}
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}

            {!rows.length ? (
              <tr>
                <td colSpan={mode === "return" ? 12 : 10} className="p-4 text-center text-xs text-muted-foreground">
                  No assets.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
