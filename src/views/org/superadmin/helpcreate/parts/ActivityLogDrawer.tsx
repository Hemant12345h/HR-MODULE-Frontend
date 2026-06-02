// src\views\org\superadmin\helpcontent\parts\ActivityLogDrawer.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem } from "@/compos/other/SmartTimeline";
import LoaderCentered from "@/compos/other/LoaderCentered";
import SmartDatePicker, { type DateRangeValue } from "@/compos/other/SmartDatePicker";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { listActivity } from "../api";
import type { HelpActivityRow, HelpListEntity } from "../types";

function fmtDateTime(v: string) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = new Date(s.includes("T") ? s : `${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toneFromType(t?: string | null) {
  const s = String(t || "").toLowerCase();
  if (s.includes("approve")) return "ok";
  if (s.includes("reject")) return "bad";
  if (s.includes("revert")) return "warn";
  return "info";
}

export default function ActivityLogDrawer({
  open,
  onOpenChange,
  mode = "entity",
  entity = "document",
  entityUuid,
  menuCode,
  title,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode?: "entity" | "range";
  entity?: HelpListEntity;
  entityUuid?: string | null;
  menuCode?: string | null;
  title?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<HelpActivityRow[]>([]);
  const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" });

  useEffect(() => {
    if (!open) return;
    setRows([]);
    setLoading(false);
    if (mode === "range") setRange({ from: "", to: "" });
  }, [open, mode]);

  useEffect(() => {
    if (!open || mode !== "entity") return;
    const u = String(entityUuid || "").trim();
    if (!u) return;

    (async () => {
      setLoading(true);
      try {
        const list = await listActivity({ entity, entity_uuid: u, limit: 300 });
        setRows(list || []);
      } catch (e: any) {
        toast.error(e?.message || "Activity load failed");
        setRows([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [open, mode, entity, entityUuid]);

  const doFetchRange = async () => {
    const from = String(range?.from || "").trim();
    const to = String(range?.to || "").trim();
    const menu_code = String(menuCode || "").trim();

    if (!menu_code) return toast.error("Topic missing");
    if (!from || !to) return toast.error("Select From and To dates");
    if (from > to) return toast.error("From date must be <= To date");

    setLoading(true);
    try {
      const list = await listActivity({ menu_code, from, to, limit: 500 });
      setRows(list || []);
    } catch (e: any) {
      toast.error(e?.message || "Activity load failed");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  const items = useMemo((): TimelineItem[] => {
    return (rows || []).map((x) => ({
      id: String(x.activity_id),
      title: String(x.activity_title || "Activity"),
      sub: [
        x.entity ? `Entity: ${x.entity}` : "",
        x.menu_code ? `Topic: ${x.menu_code}` : "",
        x.remarks ? x.remarks : "",
        x.username || "—",
      ]
        .filter(Boolean)
        .join(" • "),
      time: fmtDateTime(x.activity_dt),
      tone: toneFromType(x.activity_type),
    }));
  }, [rows]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={title || "Activity Log"}
      subtitle={mode === "entity" ? entityUuid || "" : menuCode || ""}
      width={760}
    >
      <div className="p-3 space-y-3">
        {mode === "range" ? (
          <div className="border bg-[hsl(var(--card))] p-3 flex items-end gap-2">
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-medium mb-1">Date Range</div>
              <SmartDatePicker
                mode="range"
                value={range}
                onChange={(v) => {
                  const r = (typeof v === "string" ? { from: "", to: "" } : v) as DateRangeValue;
                  setRange({ from: r.from || "", to: r.to || "" });
                }}
                placeholder="Select range"
              />
            </div>

            <Button
              type="button"
              className="h-8 px-3 rounded-none"
              onClick={doFetchRange}
              disabled={loading}
            >
              Fetch
            </Button>
          </div>
        ) : null}

        {loading ? <LoaderCentered /> : null}

        <SmartTimeline
          title="Timeline"
          subtitle="Latest on top"
          items={items}
          className="border"
        />
      </div>
    </SmartDrawer>
  );
}