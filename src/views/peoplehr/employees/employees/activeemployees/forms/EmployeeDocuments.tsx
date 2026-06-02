// peoplehr/employees/employees/activeemployees/forms/EmployeeDocuments.tsx
"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { FileText, CheckCircle2, Clock, AlertTriangle, Search } from "lucide-react";

export const formMeta = {
  title: "Employee Documents",
  subtitle: "Track required documents and verification status (KYC, HR, compliance).",
};

type Props = {
  row?: RowData | null;
  onClose?: () => void;
};

type DocStatus = "PENDING" | "SUBMITTED" | "VERIFIED" | "REJECTED";

type DocRow = {
  id: string;
  category: "Identity" | "Employment" | "Compliance";
  name: string;
  status: DocStatus;
  updatedAt: string;
  verifiedBy: string;
  remarks?: string;
};

function statusPill(s: DocStatus) {
  if (s === "VERIFIED") return { icon: CheckCircle2, cls: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (s === "SUBMITTED") return { icon: Clock, cls: "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-500/5" };
  if (s === "REJECTED") return { icon: AlertTriangle, cls: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };
  return { icon: Clock, cls: "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5" };
}

export default function EmployeeDocuments({ row, onClose }: Props) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<"ALL" | DocRow["category"]>("ALL");

  const docs: DocRow[] = useMemo(() => {
    const base: DocRow[] = [
      { id: "d1", category: "Identity", name: "Aadhaar", status: "VERIFIED", updatedAt: "2025-11-10", verifiedBy: "HR Ops" },
      { id: "d2", category: "Identity", name: "PAN", status: "SUBMITTED", updatedAt: "2025-12-01", verifiedBy: "—", remarks: "Awaiting verification" },
      { id: "d3", category: "Identity", name: "Photo", status: "VERIFIED", updatedAt: "2025-10-20", verifiedBy: "HR Ops" },

      { id: "d4", category: "Employment", name: "Offer Letter", status: "VERIFIED", updatedAt: "2025-09-25", verifiedBy: "PeopleOps" },
      { id: "d5", category: "Employment", name: "NDA / Policy Acknowledgement", status: "PENDING", updatedAt: "—", verifiedBy: "—" },
      { id: "d6", category: "Employment", name: "Bank Details (Cancelled Cheque)", status: "SUBMITTED", updatedAt: "2025-12-05", verifiedBy: "—" },

      { id: "d7", category: "Compliance", name: "Background Verification", status: "PENDING", updatedAt: "—", verifiedBy: "—" },
      { id: "d8", category: "Compliance", name: "Medical Fitness", status: "SUBMITTED", updatedAt: "2025-12-03", verifiedBy: "—" },
    ];

    // You can later load by employee id here.
    return base;
  }, [row]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (cat !== "ALL" && d.category !== cat) return false;
      if (!q) return true;
      return [d.category, d.name, d.status, d.updatedAt, d.verifiedBy, d.remarks].some((x) =>
        String(x || "").toLowerCase().includes(q)
      );
    });
  }, [docs, search, cat]);

  const header = useMemo(() => {
    return {
      emp: String(row?.empCode || "—"),
      name: String(row?.fullName || "—"),
    };
  }, [row]);

  const verifyDummy = (id: string) => {
    toast.success(`Verified (dummy): ${id}`);
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="border-b px-4 py-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">Documents</div>
              <div className="text-xs text-muted-foreground mt-1 truncate">
                Employee: <span className="text-foreground font-medium">{header.emp}</span> • {header.name}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => onClose?.()}>
                Back
              </Button>
              <Button
                className="rounded-none text-xs"
                onClick={() => toast.info("Upload flow can be wired later.")}
              >
                <FileText className="w-4 h-4 mr-2" />
                Upload Document
              </Button>
            </div>
          </div>

          <div className="px-4 py-3 border-b flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="border bg-[hsl(var(--background))] px-2 py-1 flex items-center gap-2 rounded-none">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search doc, status…"
                  className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]"
                />
              </div>

              <div className="flex items-center gap-1">
                {(["ALL", "Identity", "Employment", "Compliance"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCat(k as any)}
                    className={cn(
                      "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                      cat === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <div className="ml-auto text-xs text-muted-foreground">
                Showing <span className="text-foreground font-medium">{filtered.length}</span> documents
              </div>
            </div>
          </div>

          <div className="p-4">
            <div className="min-w-[900px]">
              <div className="grid grid-cols-[220px_260px_180px_140px_160px] border-b text-xs font-semibold bg-[hsl(var(--background))]">
                <CellH>Category</CellH>
                <CellH>Document</CellH>
                <CellH>Status</CellH>
                <CellH>Updated</CellH>
                <CellH right>Action</CellH>
              </div>

              {filtered.map((d) => {
                const meta = statusPill(d.status);
                const Icon = meta.icon;

                return (
                  <div key={d.id} className="grid grid-cols-[220px_260px_180px_140px_160px] border-b text-xs">
                    <Cell>{d.category}</Cell>
                    <Cell>
                      <div className="font-medium">{d.name}</div>
                      {d.remarks ? <div className="text-muted-foreground">{d.remarks}</div> : null}
                    </Cell>

                    <Cell>
                      <span className={cn("px-2 py-[2px] border inline-flex items-center gap-1 rounded-none", meta.cls)}>
                        <Icon className="w-4 h-4" />
                        {d.status}
                      </span>
                      <div className="text-muted-foreground mt-1">By: {d.verifiedBy || "—"}</div>
                    </Cell>

                    <Cell className="text-muted-foreground">{d.updatedAt}</Cell>

                    <Cell right>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          className="rounded-none text-xs h-8"
                          onClick={() => toast.info("Preview can be wired to PdfViewer later.")}
                        >
                          Preview
                        </Button>

                        <Button
                          className="rounded-none text-xs h-8"
                          onClick={() => {
                            if (d.status === "VERIFIED") return toast.info("Already verified.");
                            verifyDummy(d.id);
                          }}
                        >
                          Verify
                        </Button>
                      </div>
                    </Cell>
                  </div>
                );
              })}

              {!filtered.length ? (
                <div className="p-6 text-xs text-muted-foreground">No documents match your filters.</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CellH({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return <div className={cn("px-3 py-2", right ? "text-right" : "text-left")}>{children}</div>;
}
function Cell({
  children,
  right,
  className,
}: {
  children: React.ReactNode;
  right?: boolean;
  className?: string;
}) {
  return <div className={cn("px-3 py-2", right ? "text-right" : "text-left", className)}>{children}</div>;
}

(EmployeeDocuments as any).formMeta = formMeta;
