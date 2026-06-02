// peoplehr/employees/assets/assetallotment/forms/AssetDocsUploader.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Paperclip, Trash2, Plus } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export type AssetDocRow = {
  id: string;
  docType: string;

  // ✅ required
  folioNo: string; // e.g. 2025-568

  file?: File | null;
  fileName?: string; // stored
  fileUrl?: string;  // stored url (optional)
  uploadedOn?: string;

  remarks?: string;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `d_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

const DOC_TYPES = [
  "Asset Acknowledgement",
  "Laptop Handover",
  "Mobile Handover",
  "ID Card Acknowledgement",
  "Damage/Loss Note",
  "Other",
];

type Props = {
  value: AssetDocRow[];
  onChange: (rows: AssetDocRow[]) => void;
  readOnly?: boolean;
};

export default function AssetDocsUploader({ value, onChange, readOnly }: Props) {
  const rows = useMemo(() => value || [], [value]);

  const addRow = () => {
    onChange([
      ...rows,
      { id: uid(), docType: "Asset Acknowledgement", folioNo: "", file: null, remarks: "" },
    ]);
  };

  const update = (id: string, patch: Partial<AssetDocRow>) => {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const remove = (id: string) => onChange(rows.filter((r) => r.id !== id));

  return (
    <div className="border bg-[hsl(var(--card))] rounded-none">
      <div className="px-3 py-2 border-b flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold">Documents</div>
          <div className="text-[11px] text-muted-foreground">
            Print → ink sign → scan upload. Folio No is mandatory.
          </div>
        </div>

        {!readOnly ? (
          <button
            type="button"
            onClick={addRow}
            className="border px-2 py-1 text-xs rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        ) : null}
      </div>

      <div className="p-3 overflow-auto">
        <table className="w-full border-collapse text-xs min-w-[980px]">
          <thead>
            <tr className="border-b bg-[hsl(var(--background))]">
              <th className="text-left p-2 w-[60px]">S.No</th>
              <th className="text-left p-2 w-[260px]">Doc Type</th>
              <th className="text-left p-2 w-[160px]">Folio No *</th>
              <th className="text-left p-2 w-[340px]">File</th>
              <th className="text-left p-2">Remarks</th>
              <th className="text-right p-2 w-[90px]">Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r, idx) => {
              const label = r.file?.name || r.fileName || "No file selected";

              return (
                <tr key={r.id} className="border-b">
                  <td className="p-2">{idx + 1}</td>

                  <td className="p-2">
                    {readOnly ? (
                      <div className="text-xs">{r.docType}</div>
                    ) : (
                      <select
                        value={r.docType}
                        onChange={(e) => update(r.id, { docType: e.target.value })}
                        className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none w-full"
                      >
                        {DOC_TYPES.map((x) => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>

                  <td className="p-2">
                    {readOnly ? (
                      <div className={cn("text-xs", !r.folioNo && "text-red-600")}>{r.folioNo || "—"}</div>
                    ) : (
                      <input
                        value={r.folioNo || ""}
                        onChange={(e) => update(r.id, { folioNo: e.target.value })}
                        className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none w-full"
                        placeholder="2025-568"
                      />
                    )}
                  </td>

                  <td className="p-2">
                    <div className="flex items-center gap-2">
                      <span className={cn("border px-2 py-1 rounded-none text-[11px] flex-1 truncate", "bg-[hsl(var(--background))]")}>
                        <Paperclip className="w-4 h-4 inline mr-2 text-muted-foreground" />
                        {label}
                      </span>

                      {!readOnly ? (
                        <label className="border px-2 py-1 text-xs rounded-none cursor-pointer hover:border-[hsl(var(--primary))]">
                          Choose
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0] || null;
                              update(r.id, { file: f, fileName: f?.name || "" });
                            }}
                          />
                        </label>
                      ) : null}
                    </div>
                  </td>

                  <td className="p-2">
                    {readOnly ? (
                      <div className="text-[11px] text-muted-foreground">{r.remarks || "—"}</div>
                    ) : (
                      <input
                        value={r.remarks || ""}
                        onChange={(e) => update(r.id, { remarks: e.target.value })}
                        className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none w-full"
                        placeholder="Optional"
                      />
                    )}
                  </td>

                  <td className="p-2 text-right">
                    {!readOnly ? (
                      <IconButton danger title="Remove" onClick={() => remove(r.id)}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              );
            })}

            {!rows.length ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-xs text-muted-foreground">
                  No documents.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
