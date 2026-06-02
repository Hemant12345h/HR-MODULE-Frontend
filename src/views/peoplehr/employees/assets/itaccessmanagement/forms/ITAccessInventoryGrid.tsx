// peoplehr/employees/assets/itaccessmanagement/forms/ITAccessInventoryGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  Info,
  FileText,
  SquareArrowOutUpRight,
  Copy,
  Trash2,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import SmartDrawer from "@/compos/other/SmartDrawer";

export const itAccessInventoryGridMeta = {
  title: "IT Inventory",
  subtitle: "Track IT assets + access inventory with vendor & invoice attachments.",
};

const DUMMY: RowData[] = [
  {
    id: 1,
    itemCode: "IT-INV-00021",
    itemName: "Laptop - Dell Latitude",
    category: "HARDWARE",
    type: "LAPTOP",
    tagOrUser: "TAG-LTP-0021",
    serialNo: "SN-8Y2K",
    location: "Ahmedabad",
    vendor: "Techno Supplies",
    invoiceNo: "INV-2025-331",
    invoiceDate: "2025-12-02",
    invoiceUrl: "/assets/sample-invoice.pdf",
    validTo: "2026-12-01",
  },
  {
    id: 2,
    itemCode: "IT-ACC-00109",
    itemName: "Email Account",
    category: "SOFTWARE",
    type: "EMAIL",
    tagOrUser: "meera.iyer@company.com",
    serialNo: "—",
    location: "Mundra",
    vendor: "—",
    invoiceNo: "—",
    invoiceDate: "",
    invoiceUrl: "",
    validTo: "2025-12-01",
  },
  {
    id: 3,
    itemCode: "IT-INV-00007",
    itemName: "Phone - Samsung A Series",
    category: "HARDWARE",
    type: "MOBILE",
    tagOrUser: "TAG-PHN-0109",
    serialNo: "SN-PH22",
    location: "Surat",
    vendor: "Mobile Mart",
    invoiceNo: "INV-2024-078",
    invoiceDate: "2024-03-10",
    invoiceUrl: "/assets/sample-invoice.pdf",
    validTo: "2025-03-09",
  },
];

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function isExpired(validTo?: string) {
  const v = String(validTo || "").trim();
  if (!v) return false;
  return v < ymdToday();
}
function invStatus(row: RowData) {
  return isExpired(String((row as any).validTo || "")) ? "expired" : "active";
}
function pill(s: "active" | "expired") {
  return s === "active"
    ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5"
    : "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
}

function InvoiceFrame({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No invoice attached.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? (
    <iframe src={u} className="w-full h-[80vh] border rounded-none" />
  ) : (
    <img src={u} className="max-w-full border rounded-none" />
  );
}

export default function ITAccessInventoryGrid({
  onRowAction,
  selectedRow,
  rows,
  onListContextChange,
  onRequestListPdf,
}: {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
  onListContextChange?: (rows: RowData[], filterLabel: string) => void;
  onRequestListPdf?: (rows: RowData[], filterLabel: string) => void;
}) {
  const data = rows?.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "EXPIRED">("ALL");

  const [openInvoice, setOpenInvoice] = useState(false);
  const [invoiceRow, setInvoiceRow] = useState<RowData | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = invStatus(r);
      (r as any).invStatus = s;

      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "EXPIRED" && s !== "expired") return false;

      if (!q) return true;

      const hay = [
        (r as any).itemCode,
        (r as any).itemName,
        (r as any).category,
        (r as any).type,
        (r as any).tagOrUser,
        (r as any).serialNo,
        (r as any).location,
        (r as any).vendor,
        (r as any).invoiceNo,
        (r as any).invoiceDate,
        (r as any).validTo,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status]);

  const filterLabel = status === "ALL" ? "All" : status === "ACTIVE" ? "Active" : "Expired";

  useEffect(() => {
    onListContextChange?.(filtered, filterLabel);
  }, [filtered, filterLabel, onListContextChange]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, tag/user, invoice..."
              className="bg-transparent outline-none text-[12px] w-[360px] max-w-[70vw]"
            />
          </div>

          <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="bg-transparent outline-none text-[12px]"
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="EXPIRED">Expired</option>
            </select>

            <IconButton
              title="Inventory List PDF"
              onClick={() => onRequestListPdf?.(filtered, filterLabel)}
            >
              <FileText className="w-4 h-4" />
            </IconButton>
          </div>
        </div>

        <p className="text-[12px] text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> items.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="space-y-2">
          {filtered.map((r) => {
            const active = selectedRow && selectedRow.id === r.id;
            const s = invStatus(r);

            return (
              <div
                key={String(r.id)}
                className={cn(
                  "border bg-[hsl(var(--card))] rounded-none",
                  "h-[72px] flex items-center justify-between px-3 cursor-pointer",
                  active
                    ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
                    : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
                )}
                onClick={() => onRowAction("edit", r)}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground">{String((r as any).itemCode || "—")}</span>
                    <span className="border px-2 py-[2px] rounded-none text-[11px]">
                      {String((r as any).category || "—")}/{String((r as any).type || "—")}
                    </span>
                    <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pill(s))}>
                      {s.toUpperCase()}
                    </span>
                    {(r as any).validTo ? (
                      <span className="text-[11px] text-muted-foreground">
                        Valid To: <span className="text-foreground font-medium">{String((r as any).validTo)}</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="text-[13px] font-semibold truncate">{String((r as any).itemName || "—")}</div>

                  <div className="text-[12px] text-muted-foreground truncate">
                    Tag/User: <span className="text-foreground font-medium">{String((r as any).tagOrUser || "—")}</span>{" "}
                    • Serial: <span className="text-foreground font-medium">{String((r as any).serialNo || "—")}</span>{" "}
                    • Vendor: <span className="text-foreground font-medium">{String((r as any).vendor || "—")}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <IconButton
                    title="View Invoice"
                    onClick={() => {
                      setInvoiceRow(r);
                      setOpenInvoice(true);
                    }}
                  >
                    <FileText className="w-4 h-4" />
                  </IconButton>

                  <IconButton title="Info" onClick={() => onRowAction("info", r)}>
                    <Info className="w-4 h-4" />
                  </IconButton>

                  <IconButton title="Edit" onClick={() => onRowAction("edit", r)}>
                    <SquareArrowOutUpRight className="w-4 h-4" />
                  </IconButton>

                  <IconButton title="Clone" onClick={() => onRowAction("clone", r)}>
                    <Copy className="w-4 h-4" />
                  </IconButton>

                  <IconButton danger title="Retire" onClick={() => onRowAction("retire", r)}>
                    <Trash2 className="w-4 h-4" />
                  </IconButton>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <SmartDrawer
        open={openInvoice}
        onOpenChange={setOpenInvoice}
        title="Invoice / Bill"
        subtitle={
          invoiceRow
            ? `${String((invoiceRow as any).itemCode || "")} • ${String((invoiceRow as any).invoiceNo || "—")}`
            : ""
        }
        width={980}
      >
        <InvoiceFrame url={String((invoiceRow as any)?.invoiceUrl || "")} />
      </SmartDrawer>
    </div>
  );
}

(ITAccessInventoryGrid as any).formMeta = itAccessInventoryGridMeta;
