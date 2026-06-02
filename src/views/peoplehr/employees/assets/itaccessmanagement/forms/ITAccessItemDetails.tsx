// peoplehr/employees/assets/itaccessmanagement/forms/ITAccessItemDetails.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartTimeline, { type TimelineItem } from "@/compos/other/SmartTimeline";
import { BadgeCheck, BadgeX, Clock4 } from "lucide-react";

function statusPill(s?: string) {
  const x = (s || "").toLowerCase();
  if (x === "available") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (x === "assigned") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (x === "retired") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

export default function ITAccessItemDetails({ row }: { row: RowData | null }) {
  const meta = useMemo(() => {
    if (!row) return null;
    return {
      code: String(row.itemCode || "—"),
      name: String(row.itemName || "—"),
      category: String(row.category || "—"),
      type: String(row.type || "—"),
      status: String(row.status || "—"),
      tagOrUser: String(row.tagOrUser || "—"),
      serial: String(row.serialNo || "—"),
      assignedTo: String(row.assignedTo || ""),
      location: String(row.location || "—"),
      updatedOn: String(row.updatedOn || "—"),
    };
  }, [row]);

  const timeline = useMemo<TimelineItem[]>(() => {
    if (!meta) return [];
    const items: TimelineItem[] = [];

    items.push({
      id: "t1",
      title: "Item created / registered",
      sub: `${meta.category}/${meta.type} • ${meta.code}`,
      time: meta.updatedOn,
      tone: "info",
      icon: Clock4,
    });

    if (meta.status.toLowerCase() === "assigned") {
      items.push({
        id: "t2",
        title: "Assigned",
        sub: meta.assignedTo || "—",
        time: meta.updatedOn,
        tone: "warn",
        icon: BadgeCheck,
      });
    }

    if (meta.status.toLowerCase() === "retired") {
      items.push({
        id: "t3",
        title: "Retired",
        sub: "Moved out of active pool",
        time: meta.updatedOn,
        tone: "bad",
        icon: BadgeX,
      });
    }

    return items;
  }, [meta]);

  if (!meta) {
    return <div className="text-[12px] text-muted-foreground">Select an item.</div>;
  }

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="border bg-[hsl(var(--card))] rounded-none">
        <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold truncate">{meta.name}</div>
            <div className="text-[12px] text-muted-foreground mt-1">{meta.code}</div>
          </div>

          <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", statusPill(meta.status))}>
            {meta.status.toUpperCase()}
          </span>
        </div>

        <div className="p-3 text-[12px]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <KV k="Category / Type" v={`${meta.category} / ${meta.type}`} />
            <KV k="Tag / Username" v={meta.tagOrUser} />
            <KV k="Serial / Ref" v={meta.serial} />
            <KV k="Location" v={meta.location} />
            <KV k="Assigned To" v={meta.assignedTo || "—"} />
            <KV k="Last Updated" v={meta.updatedOn} />
          </div>
        </div>
      </div>

      <SmartTimeline title="Timeline" subtitle="Track changes over time (dummy timeline now)" items={timeline} />
    </div>
  );
}

function KV({ k, v }: { k: string; v: any }) {
  return (
    <div className="border p-2 rounded-none bg-[hsl(var(--background))]">
      <div className="text-[11px] text-muted-foreground">{k}</div>
      <div className="text-[12px] font-medium truncate">{String(v ?? "—")}</div>
    </div>
  );
}
