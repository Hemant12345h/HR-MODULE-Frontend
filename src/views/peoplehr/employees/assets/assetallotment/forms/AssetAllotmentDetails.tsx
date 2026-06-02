// peoplehr/employees/assets/assetallotment/forms/AssetAllotmentDetails.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileText, Eye } from "lucide-react";
import AssetDocsUploader, { type AssetDocRow } from "./AssetDocsUploader";
import AssetDocViewDrawer from "./AssetDocViewDrawer";

export const formMeta = {
  title: "Allotment Details",
  subtitle: "Read-only view for audit and history.",
};

type Props = {
  row?: RowData | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function statusPill(s: string) {
  const x = (s || "").toLowerCase();
  if (x === "active") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (x === "returned") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (x === "lost" || x === "damaged") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function resolveUrl(d: AssetDocRow) {
  const u = String(d.fileUrl || "");
  if (u) return u;
  const fn = String(d.fileName || "");
  if (!fn) return "";
  // demo fallback: if you store on server, map it here
  if (fn.startsWith("http") || fn.startsWith("/")) return fn;
  return `/uploads/${fn}`;
}

export default function AssetAllotmentDetails({ row, onClose, onTitleChange }: Props) {
  const [docOpen, setDocOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docUrl, setDocUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!onTitleChange) return;
    const no = String((row as any)?.allotmentNo || "—");
    onTitleChange(`Allotment – ${no}`, formMeta.subtitle);
  }, [row, onTitleChange]);

  const docs: AssetDocRow[] = useMemo(() => {
    const d = (row as any)?.docs;
    if (Array.isArray(d)) {
      return d.map((x: any, i: number) => ({
        id: x?.id || `d_${i}`,
        docType: String(x?.docType || "Asset Acknowledgement"),
        folioNo: String(x?.folioNo || ""),
        fileName: String(x?.fileName || ""),
        fileUrl: String(x?.fileUrl || ""),
        uploadedOn: String(x?.uploadedOn || ""),
        remarks: String(x?.remarks || ""),
      }));
    }
    return [];
  }, [row]);

  const assets = useMemo(() => {
    const a = (row as any)?.assets;
    return Array.isArray(a) ? a : [];
  }, [row]);

  if (!row) {
    return (
      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
        Select an allotment.
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-3 md:p-4 rounded-none flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {String((row as any).allotmentNo || "—")}
                <span className={cn("ml-2 border px-2 py-[2px] rounded-none text-xs", statusPill(String((row as any).status || "")))}>
                  {String((row as any).status || "").toUpperCase()}
                </span>
              </div>

              <div className="text-[11px] text-muted-foreground mt-1">
                {String((row as any).employeeName || "—")} ({String((row as any).employeeCode || "—")})
              </div>
            </div>

            <Button variant="outline" className="rounded-none text-xs" onClick={() => onClose?.()}>
              Back
            </Button>
          </div>

          {/* Assets */}
          <div className="border bg-[hsl(var(--card))] rounded-none">
            <div className="px-3 py-2 border-b flex items-center justify-between">
              <div className="text-xs font-semibold">Assets</div>
              <div className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                <FileText className="w-4 h-4" />
                {assets.length} items
              </div>
            </div>

            <div className="p-3 overflow-auto">
              <table className="w-full border-collapse text-xs min-w-[980px]">
                <thead>
                  <tr className="border-b bg-[hsl(var(--background))]">
                    <th className="text-left p-2 w-[60px]">S.No</th>
                    <th className="text-left p-2 w-[140px]">Asset Tag</th>
                    <th className="text-left p-2 min-w-[240px]">Asset Name</th>
                    <th className="text-left p-2 w-[140px]">Category</th>
                    <th className="text-left p-2 w-[180px]">Serial</th>
                    <th className="text-left p-2 w-[140px]">Issued On</th>
                    <th className="text-left p-2 w-[160px]">Expected Return</th>
                    <th className="text-left p-2 w-[140px]">Returned On</th>
                    <th className="text-left p-2 w-[160px]">Condition (Return)</th>
                    <th className="text-left p-2">Remarks</th>
                  </tr>
                </thead>

                <tbody>
                  {assets.map((a: any, i: number) => (
                    <tr key={i} className="border-b">
                      <td className="p-2">{Number(a.sno ?? i + 1)}</td>
                      <td className="p-2">{String(a.assetTag || "—")}</td>
                      <td className="p-2">{String(a.assetName || "—")}</td>
                      <td className="p-2">{String(a.category || "—")}</td>
                      <td className="p-2">{String(a.serialNo || "—")}</td>
                      <td className="p-2">{String(a.issuedOn || "—")}</td>
                      <td className="p-2">{String(a.expectedReturn || "—")}</td>
                      <td className="p-2">{String(a.returnedOn || "—")}</td>
                      <td className="p-2">{String(a.conditionOnReturn || "—")}</td>
                      <td className="p-2">{String(a.remarks || "")}</td>
                    </tr>
                  ))}

                  {!assets.length ? (
                    <tr>
                      <td colSpan={10} className="p-4 text-center text-xs text-muted-foreground">
                        No assets.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          {/* Docs (read-only table + view buttons) */}
          <div className="border bg-[hsl(var(--card))] rounded-none">
            <div className="px-3 py-2 border-b flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold">Documents</div>
                <div className="text-[11px] text-muted-foreground">View scanned PDF inside drawer</div>
              </div>
            </div>

            <div className="p-3 overflow-auto">
              <table className="w-full border-collapse text-xs min-w-[900px]">
                <thead>
                  <tr className="border-b bg-[hsl(var(--background))]">
                    <th className="text-left p-2 w-[60px]">S.No</th>
                    <th className="text-left p-2 w-[260px]">Doc Type</th>
                    <th className="text-left p-2 w-[140px]">Folio</th>
                    <th className="text-left p-2">File</th>
                    <th className="text-right p-2 w-[120px]">View</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d, i) => (
                    <tr key={d.id} className="border-b">
                      <td className="p-2">{i + 1}</td>
                      <td className="p-2">{d.docType}</td>
                      <td className="p-2">{d.folioNo || "—"}</td>
                      <td className="p-2 text-muted-foreground">{d.fileName || d.fileUrl || "—"}</td>
                      <td className="p-2 text-right">
                        <Button
                          variant="outline"
                          className="rounded-none h-7 text-[11px]"
                          onClick={() => {
                            setDocTitle(`${d.docType} • Folio ${d.folioNo || "—"}`);
                            setDocUrl(resolveUrl(d) || undefined);
                            setDocOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-1" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {!docs.length ? (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-xs text-muted-foreground">
                        No documents.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          {/* (keep your uploader read-only if you still want) */}
          <AssetDocsUploader value={docs} onChange={() => {}} readOnly />
        </div>
      </div>

      <AssetDocViewDrawer open={docOpen} onOpenChange={setDocOpen} title={docTitle} url={docUrl} />
    </div>
  );
}

(AssetAllotmentDetails as any).formMeta = formMeta;
