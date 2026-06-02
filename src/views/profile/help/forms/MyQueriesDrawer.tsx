// src\views\profile\help\forms\MyQueriesDrawer.tsx

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Send,
  CheckCircle2,
  Eye,
  Paperclip,
  RotateCcw,
} from "lucide-react";
import SmartDrawer from "@/compos/other/SmartDrawer";
import ResponsiveDataTable, {
  type RdtColumn,
} from "@/compos/other/ResponsiveDataTable";
import SmartTimeline, {
  type TimelineItem,
  type TimelineTone,
} from "@/compos/other/SmartTimeline";
import IconButton from "@/compos/other/IconButton";
import { Textarea } from "@/components/ui/textarea";
import {
  addMyHelpFeedbackComment,
  closeMyHelpFeedback,
  getMyHelpFeedback,
  listMyHelpFeedback,
  listMyHelpFeedbackActivity,
  reopenMyHelpFeedback,
} from "../api";
import type {
  HelpFeedbackActivityRow,
  HelpFeedbackRow,
  HelpFeedbackStatus,
} from "../types";

const FILES_BASE = (import.meta.env.VITE_FILES_BASE_URL || "")
  .toString()
  .trim()
  .replace(/\/+$/, "");

interface MyQueriesDrawerProps {
  open: boolean;
  onClose?: () => void;
}

export default function MyQueriesDrawer({
  open,
  onClose,
}: MyQueriesDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<HelpFeedbackRow[]>([]);
  const [status, setStatus] = useState<"" | HelpFeedbackStatus>("");

  const [viewOpen, setViewOpen] = useState(false);
  const [activeUuid, setActiveUuid] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      const rows = await listMyHelpFeedback({
        status: status || null,
        limit: 200,
      });
      setItems(rows);
    } catch (err) {
      console.error("My help queries:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    load();
  }, [open, status]);

  const counts = useMemo(() => {
    const out = {
      open: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
      cancelled: 0,
    };
    items.forEach((x) => {
      if (x.status in out) (out as any)[x.status] += 1;
    });
    return out;
  }, [items]);

  const columns = useMemo<RdtColumn<HelpFeedbackRow>[]>(
    () => [
      {
        key: "ref_no",
        header: "Ref No",
        label: "Ref No",
        kind: "custom",
        sortOptions: [{ label: "Ref No", value: "ref_no" }],
        render: (row) => (
          <div className="text-[11px] font-medium">{row.ref_no || "—"}</div>
        ),
      },
      {
        key: "subject",
        header: "Subject",
        label: "Subject",
        kind: "twoLine",
        primary: "subject",
        secondary: ["details"],
        secondarySep: " ",
        sortOptions: [
          { label: "Subject", value: "subject" },
          { label: "Created", value: "created_at" },
          { label: "Updated", value: "updated_at" },
        ],
        secondaryClassName: "line-clamp-1",
      },
      {
        key: "status",
        header: "Status",
        label: "Status",
        kind: "statusPill",
        value: (row) => labelStatus(row.status),
        tone: (status) => toneForStatusLabel(status),
        sortOptions: [{ label: "Status", value: "status" }],
      },
      {
        key: "priority",
        header: "Priority",
        label: "Priority",
        kind: "custom",
        sortOptions: [{ label: "Priority", value: "priority" }],
        render: (row) => (
          <div className="text-[11px]">{row.priority || "—"}</div>
        ),
      },
      {
        key: "dates",
        header: "Dates",
        label: "Dates",
        kind: "twoLine",
        primary: (row) => `Created: ${fmtDateTime(row.created_at)}`,
        secondary: [(row) => `Updated: ${fmtDateTime(row.updated_at)}`],
        secondarySep: "",
        sortOptions: [
          { label: "Created", value: "created_at" },
          { label: "Updated", value: "updated_at" },
        ],
      },
      {
        key: "actions",
        header: "Action",
        label: "Action",
        kind: "custom",
        render: (row) => (
          <div className="flex justify-start">
            <IconButton
              title="View query"
              onClick={(e) => {
                e?.stopPropagation();
                setActiveUuid(row.feedback_uuid);
                setViewOpen(true);
              }}
              className="w-8 h-8 flex items-center justify-center"
            >
              <Eye className="w-3.5 h-3.5" />
            </IconButton>
          </div>
        ),
      },
    ],
    []
  );

  if (!open) return null;

  return (
    <>
      <div className="h-full min-h-0 flex flex-col">
        <div className="border-b px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">My Queries</h2>
            <p className="text-[11px] text-muted-foreground">
              Track your raised feedback and support requests
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-[11px] text-muted-foreground">
              Open: {counts.open} · In Process: {counts.in_progress} · Resolved:{" "}
              {counts.resolved} · Closed: {counts.closed} · Rejected:{" "}
              {counts.cancelled}
            </div>

            <select
              className="border px-2 py-2 bg-transparent outline-none text-xs"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
            >
              <option value="">All</option>
              <option value="open">Open</option>
              <option value="in_progress">In Process</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Rejected</option>
            </select>

            {onClose && (
              <button
                type="button"
                className="border px-2 py-2 text-xs btn-pressable"
                onClick={onClose}
              >
                Back to Help
              </button>
            )}
          </div>
        </div>

        <div className="text-xs flex-1 min-h-0 overflow-hidden">
          <div className="flex-1 min-h-0">
            <ResponsiveDataTable
              rows={loading ? [] : items}
              columns={columns}
              rowKey={(row) => row.feedback_uuid}
              emptyText={loading ? "Loading..." : "No queries found."}
              maxHeight="100%"
              className="h-full"
              showSerial
              onRowClick={(row) => {
                setActiveUuid(row.feedback_uuid);
                setViewOpen(true);
              }}
            />
          </div>
        </div>
      </div>

      <QueryDetailDrawer
        open={viewOpen}
        feedbackUuid={activeUuid}
        onClose={() => {
          setViewOpen(false);
          setActiveUuid(null);
        }}
        onChanged={load}
      />
    </>
  );
}

function QueryDetailDrawer({
  open,
  feedbackUuid,
  onClose,
  onChanged,
}: {
  open: boolean;
  feedbackUuid: string | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [savingComment, setSavingComment] = useState(false);
  const [savingAction, setSavingAction] = useState(false);

  const [detail, setDetail] = useState<HelpFeedbackRow | null>(null);
  const [activity, setActivity] = useState<HelpFeedbackActivityRow[]>([]);
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  async function load() {
    if (!feedbackUuid) return;

    try {
      setLoading(true);
      const [d, a] = await Promise.all([
        getMyHelpFeedback(feedbackUuid),
        listMyHelpFeedbackActivity(feedbackUuid),
      ]);
      setDetail(d);
      setActivity(a);
    } catch (err) {
      console.error("Help query detail:", err);
      setDetail(null);
      setActivity([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open || !feedbackUuid) return;
    load();
  }, [open, feedbackUuid]);

  useEffect(() => {
    autoResize();
  }, [message, open]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  async function handleAddComment() {
    if (!feedbackUuid || !message.trim()) return;
    try {
      setSavingComment(true);
      await addMyHelpFeedbackComment(feedbackUuid, message.trim());
      setMessage("");
      await load();
      onChanged();
    } catch (err) {
      console.error("Add comment:", err);
    } finally {
      setSavingComment(false);
    }
  }

  async function handleCloseIssue() {
    if (!feedbackUuid) return;
    try {
      setSavingAction(true);
      await closeMyHelpFeedback(feedbackUuid, {
        remarks: message.trim() || null,
        resolution_notes: message.trim() || null,
      });
      setMessage("");
      await load();
      onChanged();
    } catch (err) {
      console.error("Close issue:", err);
    } finally {
      setSavingAction(false);
    }
  }

  async function handleReopenIssue() {
    if (!feedbackUuid) return;
    try {
      setSavingAction(true);
      await reopenMyHelpFeedback(feedbackUuid, {
        remarks: message.trim() || null,
      });
      setMessage("");
      await load();
      onChanged();
    } catch (err) {
      console.error("Reopen issue:", err);
    } finally {
      setSavingAction(false);
    }
  }

  const canClose = detail?.status !== "closed";
  const canReopen =
    detail?.status === "closed" ||
    detail?.status === "resolved" ||
    detail?.status === "cancelled";

  const leftActionTitle = canReopen ? "Reopen issue" : canClose ? "Close issue" : "";

  const timelineItems = useMemo<TimelineItem[]>(() => {
    return activity.map((item) => {
      const attachmentHref = pickAttachmentHref(item);
      const meta = [item.activity_by_name || "User", fmtDateTime(item.activity_dt)]
        .filter(Boolean)
        .join(" • ");

      const subParts = [item.remarks || "", attachmentHref ? "Attachment available" : ""].filter(Boolean);


      return {
        id: item.activity_uuid,
        title: item.title || "Activity",
        sub: subParts.join(" • "),
        time: meta,
        tone: toneForActivity(item),
        href: attachmentHref || undefined,
        icon: attachmentHref ? Paperclip : undefined,
      };
    });
  }, [activity]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={(v) => !v && onClose()}
      side="right"
      width={760}
      title={detail?.ref_no ? `Query ${detail.ref_no}` : "Query Details"}
      subtitle={detail?.subject || "Raised support request"}
      bodyScroll={false}
      footer=""
    >
      <div className="h-full min-h-0 flex flex-col text-xs">
        {loading && <div className="text-muted-foreground p-3">Loading...</div>}

        {!loading && detail && (
          <>
            <section className="border p-3 space-y-2 shrink-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  {labelStatus(detail.status)}
                </div>
                <div>
                  <span className="text-muted-foreground">Priority:</span>{" "}
                  {detail.priority || "—"}
                </div>
                <div>
                  <span className="text-muted-foreground">Created:</span>{" "}
                  {fmtDateTime(detail.created_at)}
                </div>
                <div>
                  <span className="text-muted-foreground">Updated:</span>{" "}
                  {fmtDateTime(detail.updated_at)}
                </div>
                <div>
                  <span className="text-muted-foreground">Assigned:</span>{" "}
                  {detail.assigned_to_name || "—"}
                </div>
                <div>
                  <span className="text-muted-foreground">Topic:</span>{" "}
                  {detail.topic_label || "—"}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold">Details</div>
                <div className="text-[11px] text-muted-foreground whitespace-pre-wrap">
                  {detail.details}
                </div>
              </div>

              {!!detail.resolution_notes && (
                <div>
                  <div className="text-[11px] font-semibold">Resolution notes</div>
                  <div className="text-[11px] text-muted-foreground whitespace-pre-wrap">
                    {detail.resolution_notes}
                  </div>
                </div>
              )}

              {!!pickAttachmentHref(detail) && (
                <div className="pt-1">
                  <a
                    href={pickAttachmentHref(detail)!}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] underline"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    Open attachment
                  </a>
                </div>
              )}
            </section>

            <div className="flex-1 min-h-0 py-2">
              <SmartTimeline
                title="Timeline"
                subtitle="Comments, updates and status changes"
                items={timelineItems}
              />
            </div>

            <section className="border-t shrink-0">
              <div className="border flex items-end gap-2 px-2 py-2">
                {(canReopen || canClose) && (
                  <div className="shrink-0">
                    {canReopen ? (
                      <IconButton
                        title={savingAction ? "Reopening..." : "Reopen"}
                        tone="orange"
                        disabled={savingAction || savingComment}
                        onClick={handleReopenIssue}
                        className="w-8 h-8 flex items-center justify-center"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </IconButton>
                    ) : canClose ? (
                      <IconButton
                        title={savingAction ? "Closing..." : "Close issue"}
                        tone="green"
                        disabled={savingAction || savingComment}
                        onClick={handleCloseIssue}
                        className="w-8 h-8 flex items-center justify-center border-none"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </IconButton>
                    ) : null}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <Textarea
                    ref={textareaRef}
                    rows={1}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      leftActionTitle
                        ? `Write comment or ${leftActionTitle.toLowerCase()}...`
                        : "Write your comment..."
                    }
                    className="min-h-[36px] max-h-[160px] resize-none border-0 shadow-none focus-visible:ring-0 px-0 p-2 text-xs bg-transparent"
                    onInput={autoResize}
                  />
                </div>

                <div className="shrink-0">
                  <IconButton
                    title={savingComment ? "Sending..." : "Send comment"}
                    disabled={savingComment || savingAction || !message.trim()}
                    onClick={handleAddComment}
                    className="w-8 h-8 flex items-center justify-center border-none"
                  >
                    <Send className="w-4 h-4" />
                  </IconButton>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </SmartDrawer>
  );
}

function fmtDateTime(v?: string | null) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function labelStatus(v?: string | null) {
  switch (v) {
    case "in_progress":
      return "In Process";
    case "resolved":
      return "Resolved";
    case "closed":
      return "Closed";
    case "cancelled":
      return "Rejected";
    case "open":
    default:
      return "Open";
  }
}

function toneForStatusLabel(status: string): string {
  const s = String(status || "").toLowerCase();

  if (s.includes("resolved") || s.includes("closed")) {
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  }

  if (s.includes("rejected") || s.includes("cancelled")) {
    return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  }

  if (s.includes("process") || s.includes("open")) {
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  }

  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

function toneForActivity(item: HelpFeedbackActivityRow): TimelineTone {
  const raw = `${(item as any)?.status || ""} ${item.title || ""}`.toLowerCase();

  if (
    raw.includes("resolved") ||
    raw.includes("closed") ||
    raw.includes("completed")
  ) {
    return "ok";
  }

  if (raw.includes("rejected") || raw.includes("cancelled")) {
    return "bad";
  }

  if (
    raw.includes("open") ||
    raw.includes("progress") ||
    raw.includes("pending")
  ) {
    return "warn";
  }

  return "info";
}

function pickAttachmentHref(obj: any): string | null {
  const raw =
    obj?.attachment_url ||
    obj?.attachment_path ||
    obj?.file_url ||
    obj?.file_path ||
    obj?.attachment?.file_path ||
    obj?.attachment?.path ||
    null;

  if (!raw) return null;

  const s = String(raw).trim();
  if (!s) return null;
  if (/^(https?:\/\/|data:|blob:)/i.test(s)) return s;

  if (!FILES_BASE) return s;
  return `${FILES_BASE}/${s.replace(/^\/+/, "")}`;
}