// src/layouts/capa/Capa.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Dot,
  RefreshCcw,
  Search,
  ShieldCheck,
  Ship,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { cn } from "@/lib/utils";

import { addCapaComment, changeCapaStatus, getMyCapaTasks } from "./api";
import type { CapaTaskRow } from "./types";
import {
  badgeClass,
  fmtDmy,
  isOverdue,
  priorityToneClass,
  s,
  statusLabel,
  statusToneClass,
} from "./utils";

export default function Capa() {
  const [rows, setRows] = useState<CapaTaskRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [activeUuid, setActiveUuid] = useState("");
  const [comment, setComment] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const out = await getMyCapaTasks();
      setRows(out.rows || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load CAPA tasks");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const doComment = async (caUuid: string) => {
    const note = comment.trim();
    if (!note) return toast.error("Comment is required");

    setSaving(true);
    try {
      await addCapaComment(caUuid, note);
      toast.success("Comment added");
      setComment("");
      setActiveUuid("");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Comment failed");
    } finally {
      setSaving(false);
    }
  };

  const doStatus = async (
    caUuid: string,
    status: "IN_PROGRESS" | "REQUESTED_CLOSURE",
  ) => {
    const note = comment.trim();
    if (!note) return toast.error("Comment is required");

    setSaving(true);
    try {
      await changeCapaStatus(caUuid, status, note);
      toast.success("Status updated");
      setComment("");
      setActiveUuid("");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Status update failed");
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();

    return (rows || []).filter((r) => {
      const status = s(r.status).toUpperCase();
      if (status === "CLOSED" || status === "MERGED") return false;

      if (!qq) return true;

      return [
        r.ca_display_no,
        r.title,
        r.description,
        r.module_name,
        r.vessel_name,
        r.priority,
        r.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(qq);
    });
  }, [rows, q]);

  const counts = useMemo(() => {
    let overdue = 0;
    let closure = 0;

    for (const r of filtered) {
      if (isOverdue(r.target_date, r.status)) overdue++;
      if (s(r.status).toUpperCase() === "REQUESTED_CLOSURE") closure++;
    }

    return { total: filtered.length, overdue, closure };
  }, [filtered]);

  return (
    <div className="w-full h-full min-h-0 flex flex-col overflow-hidden bg-[hsl(var(--card))] -mt-4">
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">CAPA Tasks</div>
          <div className="text-[10px] text-muted-foreground truncate">
            My assigned corrective actions
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className={badgeClass("border-border text-muted-foreground")}>
            <Dot className="w-3 h-3" />
            {counts.total}
          </span>

          <Button
            variant="outline"
            className="h-7 w-7 px-0 rounded-none"
            onClick={load}
            disabled={loading}
          >
            <RefreshCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <div className="p-3 border-b shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search CAPA..."
            className={cn(
              "h-8 w-full pl-7 pr-2 text-[11px]",
              "border bg-[hsl(var(--background))]",
              "focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]",
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mt-2">
          <MiniStat label="Open" value={counts.total} />
          <MiniStat label="Closure" value={counts.closure} />
          <MiniStat label="Overdue" value={counts.overdue} danger />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        {loading ? <LoaderCentered /> : null}

        {!loading && !filtered.length ? (
          <div className="border p-6 text-center bg-[hsl(var(--card))]">
            <div className="text-[11px] text-muted-foreground">
              No CAPA tasks found.
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          {filtered.map((r) => {
            const overdue = isOverdue(r.target_date, r.status);
            const isActive = activeUuid === r.ca_uuid;
            const status = s(r.status).toUpperCase();

            return (
              <div
                key={r.ca_uuid}
                className="border bg-[hsl(var(--card))] hover:border-[hsl(var(--primary))] transition-colors"
              >
                <div className="p-3 border-b">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold truncate">
                        {s(r.ca_display_no)} • {s(r.title)}
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                        {s(r.description) || "—"}
                      </div>
                    </div>

                    <span className={badgeClass(statusToneClass(r.status))}>
                      {statusLabel(r.status)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      {s(r.module_name) || "CAPA"}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <Ship className="w-3 h-3" />
                      {s(r.vessel_name) || "—"}
                    </span>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1",
                        overdue && "text-red-600 font-semibold",
                      )}
                    >
                      <CalendarDays className="w-3 h-3" />
                      {fmtDmy(r.target_date)}
                    </span>
                  </div>
                </div>

                <div className="p-2 space-y-2">
                  {isActive ? (
                    <>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Enter comment..."
                        className="w-full min-h-[70px] border bg-background p-2 text-[11px] outline-none resize-none"
                      />

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-none h-7 text-[11px]"
                          disabled={saving}
                          onClick={() => doComment(r.ca_uuid)}
                        >
                          Add Comment
                        </Button>

                        {status === "RAISED" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-none h-7 text-[11px]"
                            disabled={saving}
                            onClick={() => doStatus(r.ca_uuid, "IN_PROGRESS")}
                          >
                            In Progress
                          </Button>
                        ) : null}

                        {status !== "REQUESTED_CLOSURE" ? (
                          <Button
                            size="sm"
                            className="rounded-none h-7 text-[11px]"
                            disabled={saving}
                            onClick={() =>
                              doStatus(r.ca_uuid, "REQUESTED_CLOSURE")
                            }
                          >
                            Request Closure
                          </Button>
                        ) : null}

                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-none h-7 text-[11px]"
                          disabled={saving}
                          onClick={() => {
                            setActiveUuid("");
                            setComment("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className={badgeClass(priorityToneClass(r.priority))}>
                        {s(r.priority) || "—"}
                      </span>

                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-none h-7 text-[11px]"
                        onClick={() => {
                          setActiveUuid(r.ca_uuid);
                          setComment("");
                        }}
                      >
                        Comment / Action
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  danger,
}: {
  label: string;
  value: number;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        "border px-2 py-1 bg-[hsl(var(--background))]",
        danger && value > 0 && "border-red-600 text-red-600",
      )}
    >
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="text-xs font-semibold">{value}</div>
    </div>
  );
}