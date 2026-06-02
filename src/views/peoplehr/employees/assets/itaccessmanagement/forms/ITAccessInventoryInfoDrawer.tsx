// peoplehr/employees/assets/itaccessmanagement/forms/ITAccessInventoryInfoDrawer.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem, type TimelineTone } from "@/compos/other/SmartTimeline";
import { FileText, Package, ArrowRightLeft, User, Building2, ShieldAlert, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type MoveEvent = {
  id: string;
  when: string;            // "YYYY-MM-DD HH:mm"
  title: string;           // "Moved to Stock"
  from?: string;           // "Procurement"
  to?: string;             // "IT Store"
  by?: string;             // "Amit (IT)"
  location?: string;       // "Ahmedabad"
  notes?: string;
  tone?: TimelineTone;     // ok/warn/bad/info
};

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

function buildDefaultMoves(row: RowData): MoveEvent[] {
  const code = String((row as any).itemCode || "");
  const invoiceNo = String((row as any).invoiceNo || "");
  const invoiceDate = String((row as any).invoiceDate || "");
  const vendor = String((row as any).vendor || "");
  const location = String((row as any).location || "");
  const validTo = String((row as any).validTo || "");

  const items: MoveEvent[] = [
    {
      id: "created",
      when: invoiceDate ? `${invoiceDate} 10:05` : "2025-01-10 10:05",
      title: "Inventory item created",
      from: "System",
      to: "Inventory",
      by: "IT Admin",
      location,
      notes: code ? `Item Code: ${code}` : "",
      tone: "ok",
    },
  ];

  if (invoiceNo && vendor) {
    items.push({
      id: "invoice",
      when: invoiceDate ? `${invoiceDate} 11:20` : "2025-01-10 11:20",
      title: "Invoice/Bill attached",
      from: vendor,
      to: "Inventory Record",
      by: "IT Admin",
      location,
      notes: `Invoice: ${invoiceNo}`,
      tone: "ok",
    });
  } else {
    items.push({
      id: "invoice-missing",
      when: "2025-01-10 11:20",
      title: "Invoice missing",
      from: "Vendor",
      to: "Pending attachment",
      by: "IT Admin",
      location,
      notes: "Attach invoice/bill for audit.",
      tone: "warn",
    });
  }

  items.push({
    id: "stock",
    when: "2025-01-12 09:10",
    title: "Moved to Stock",
    from: "Received",
    to: "IT Store",
    by: "Store Keeper",
    location,
    notes: "Stored in IT cabinet.",
    tone: "ok",
  });

  // Optional simulated assignment if looks like user/email
  const tagOrUser = String((row as any).tagOrUser || "");
  const looksLikeUser = tagOrUser.includes("@");
  if (looksLikeUser) {
    items.push({
      id: "assigned",
      when: "2025-01-15 17:40",
      title: "Assigned to user",
      from: "IT Store",
      to: tagOrUser,
      by: "IT Support",
      location,
      notes: "Issued to employee.",
      tone: "ok",
    });
  }

  if (validTo) {
    items.push({
      id: "validto",
      when: `${validTo} 00:00`,
      title: "Validity tracked",
      from: "Policy",
      to: `Valid To: ${validTo}`,
      by: "System",
      location,
      notes: "",
      tone: invStatus(row) === "expired" ? "bad" : "info",
    });
  }

  if (invStatus(row) === "expired") {
    items.push({
      id: "expired",
      when: `${validTo || ymdToday()} 09:00`,
      title: "Moved to Expired",
      from: "Active Inventory",
      to: "Expired Inventory",
      by: "System/IT Admin",
      location,
      notes: "Renew/replace or retire.",
      tone: "bad",
    });
  }

  return items;
}

function toTimeline(moves: MoveEvent[]): TimelineItem[] {
  return moves.map((m) => {
    const subParts = [
      m.from && m.to ? `${m.from} → ${m.to}` : m.to ? `${m.to}` : m.from ? `${m.from}` : "",
      m.by ? `By: ${m.by}` : "",
      m.location ? `Loc: ${m.location}` : "",
      m.notes ? m.notes : "",
    ].filter(Boolean);

    const icon =
      m.title.toLowerCase().includes("invoice") ? FileText :
      m.title.toLowerCase().includes("assigned") ? User :
      m.title.toLowerCase().includes("stock") ? Package :
      m.title.toLowerCase().includes("expired") ? ShieldAlert :
      m.title.toLowerCase().includes("moved") ? ArrowRightLeft :
      BadgeCheck;

    return {
      id: m.id,
      title: m.title,
      sub: subParts.join(" • "),
      time: m.when,
      tone: m.tone ?? "info",
      icon,
    };
  });
}

export default function ITAccessInventoryInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const s = row ? invStatus(row) : "active";

  const moves = useMemo(() => {
    if (!row) return [];
    const raw = (row as any).moves as MoveEvent[] | undefined;
    return Array.isArray(raw) && raw.length ? raw : buildDefaultMoves(row);
  }, [row]);

  const timelineItems = useMemo(() => toTimeline(moves), [moves]);

  const invoiceUrl = String((row as any)?.invoiceUrl || "");

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Inventory Info"
      subtitle={row ? `${String((row as any).itemCode || "—")} • ${String((row as any).itemName || "—")}` : ""}
      width={980}
    >
      {!row ? (
        <div className="text-[12px] text-muted-foreground">No record selected.</div>
      ) : (
        <div className="space-y-3">
          {/* Summary */}
          <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-foreground">{String((row as any).itemCode || "—")}</span>
                  <span className="border px-2 py-[2px] rounded-none text-[11px]">
                    {String((row as any).category || "—")}/{String((row as any).type || "—")}
                  </span>
                  <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pill(s as any))}>
                    {String(s).toUpperCase()}
                  </span>
                </div>

                <div className="text-[13px] font-semibold truncate mt-1">
                  {String((row as any).itemName || "—")}
                </div>

                <div className="text-[12px] text-muted-foreground mt-1">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-4 h-4" /> {String((row as any).location || "—")}
                  </span>
                  <span className="mx-2">•</span>
                  Tag/User: <span className="text-foreground font-medium">{String((row as any).tagOrUser || "—")}</span>
                  <span className="mx-2">•</span>
                  Serial: <span className="text-foreground font-medium">{String((row as any).serialNo || "—")}</span>
                </div>

                <div className="text-[12px] text-muted-foreground mt-1">
                  Vendor: <span className="text-foreground font-medium">{String((row as any).vendor || "—")}</span>
                  <span className="mx-2">•</span>
                  Invoice: <span className="text-foreground font-medium">{String((row as any).invoiceNo || "—")}</span>
                  <span className="mx-2">•</span>
                  Valid To: <span className="text-foreground font-medium">{String((row as any).validTo || "—")}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none h-8 text-[12px]"
                  disabled={!invoiceUrl}
                  onClick={() => {
                    if (!invoiceUrl) return;
                    window.open(invoiceUrl, "_blank", "noopener,noreferrer");
                  }}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Invoice
                </Button>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <SmartTimeline
            title="Movement Timeline"
            subtitle="Where/when it moved (stock → assigned → returned → expired)."
            items={timelineItems}
          />
        </div>
      )}
    </SmartDrawer>
  );
}
