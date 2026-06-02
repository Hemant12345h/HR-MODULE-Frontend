// peoplehr/recruitment/onboarding/onboardingworkspace/forms/OnboardingWorkspacePanel.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  FileText,
  Target,
  CalendarClock,
  User,
  Building2,
  Briefcase,
  Layers,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock4,
} from "lucide-react";

export const formMeta = {
  title: "Onboarding Workspace",
  subtitle: "Single hire 360° execution: update activities, track progress, view timeline.",
};

type Props = {
  row: RowData;
  onBack: () => void;
  onViewPdf: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

type Phase = "PRE_JOINING" | "JOINING_DAY" | "INDUCTION" | "PROBATION" | "CLOSED";
type Status = "PENDING" | "DONE" | "BLOCKED" | "NA";

type Log = {
  _id: string;
  sno: number;
  phase: Phase;
  activity: string;
  dueDate?: string;
  doneOn?: string; // datetime-local
  doneBy?: string;
  status: Status;
  remarks?: string;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function nowLocalDateTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function phaseLabel(p: Phase) {
  if (p === "PRE_JOINING") return "Pre-Joining";
  if (p === "JOINING_DAY") return "Joining Day";
  if (p === "INDUCTION") return "Induction";
  if (p === "PROBATION") return "Probation";
  return "Closed";
}

function nextStage(s: Phase): Phase {
  if (s === "PRE_JOINING") return "JOINING_DAY";
  if (s === "JOINING_DAY") return "INDUCTION";
  if (s === "INDUCTION") return "PROBATION";
  if (s === "PROBATION") return "CLOSED";
  return "CLOSED";
}

function pillForStatus(s: Status) {
  if (s === "DONE") return { icon: CheckCircle2, cls: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5", label: "Done" };
  if (s === "BLOCKED") return { icon: AlertTriangle, cls: "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5", label: "Blocked" };
  if (s === "NA") return { icon: XCircle, cls: "border-[hsl(var(--border))] text-muted-foreground bg-transparent", label: "N/A" };
  return { icon: Clock4, cls: "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5", label: "Pending" };
}

export default function OnboardingWorkspacePanel({ row, onBack, onViewPdf, onTitleChange }: Props) {
  const hdr = useMemo(() => {
    const t = (row as any)?.templates || {};
    return {
      caseNo: String((row?.caseNo as any) || "—"),
      stage: (String((row?.stage as any) || "PRE_JOINING").toUpperCase() as Phase) || "PRE_JOINING",
      status: String((row?.status as any) || "active"),
      businessUnit: String((row?.businessUnit as any) || "—"),
      candidateName: String((row?.candidateName as any) || "—"),
      position: String((row?.position as any) || "—"),
      joiningDate: String((row?.joiningDate as any) || "—"),
      manager: String((row?.manager as any) || "—"),
      hrOwner: String((row?.hrOwner as any) || "—"),
      notes: String((row?.notes as any) || ""),
      templates: {
        checklist: String(t.checklist || "—"),
        formalities: String(t.formalities || "—"),
        induction: String(t.induction || "—"),
        probation: String(t.probation || "—"),
      },
    };
  }, [row]);

  const [stage, setStage] = useState<Phase>(hdr.stage);
  const [tab, setTab] = useState<"OVERVIEW" | Phase | "TIMELINE">("OVERVIEW");

  const [logs, setLogs] = useState<Log[]>(() => {
    const existing = (row as any)?.activityLogs as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      return existing.map((x, i) => ({
        _id: String(x?._id || uid()),
        sno: Number(x?.sno ?? i + 1),
        phase: (String(x?.phase || "PRE_JOINING").toUpperCase() as Phase) || "PRE_JOINING",
        activity: String(x?.activity || ""),
        dueDate: String(x?.dueDate || ""),
        doneOn: String(x?.doneOn || ""),
        doneBy: String(x?.doneBy || ""),
        status: (String(x?.status || "PENDING").toUpperCase() as Status) || "PENDING",
        remarks: String(x?.remarks || ""),
      }));
    }
    // light dummy
    return [
      { _id: uid(), sno: 1, phase: "PRE_JOINING", activity: "Collect Aadhaar + PAN copies", dueDate: "2025-02-05", status: "PENDING" },
      { _id: uid(), sno: 2, phase: "PRE_JOINING", activity: "Verify education certificates", dueDate: "2025-02-07", status: "PENDING" },
      { _id: uid(), sno: 3, phase: "JOINING_DAY", activity: "Policy acknowledgement + NDA", dueDate: hdr.joiningDate, status: "PENDING" },
      { _id: uid(), sno: 4, phase: "INDUCTION", activity: "Attend company induction", dueDate: "", status: "PENDING" },
      { _id: uid(), sno: 5, phase: "PROBATION", activity: "30-day review", dueDate: "", status: "PENDING" },
    ];
  });

  const [draft, setDraft] = useState({
    activity: "",
    dueDate: "",
    doneOn: nowLocalDateTime(),
    doneBy: hdr.hrOwner !== "—" ? hdr.hrOwner : "",
    status: "DONE" as Status,
    remarks: "",
  });

  useEffect(() => {
    onTitleChange?.(`Onboarding Workspace – ${hdr.caseNo}`, `${hdr.candidateName} • ${hdr.businessUnit} • Stage: ${phaseLabel(stage)}`);
  }, [onTitleChange, hdr.caseNo, hdr.candidateName, hdr.businessUnit, stage]);

  const derived = useMemo(() => {
    const total = logs.length;
    const done = logs.filter((x) => x.status === "DONE").length;
    const blocked = logs.filter((x) => x.status === "BLOCKED").length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, blocked, pct };
  }, [logs]);

  const currentPhase: Phase = tab === "OVERVIEW" || tab === "TIMELINE" ? stage : tab;

  const filtered = useMemo(() => {
    if (tab === "OVERVIEW") return logs;
    if (tab === "TIMELINE") return logs;
    return logs.filter((x) => x.phase === tab);
  }, [logs, tab]);

  const addLog = () => {
    if (stage === "CLOSED") return toast.error("Case is closed.");
    if (tab === "OVERVIEW" || tab === "TIMELINE") return toast.error("Select a phase tab to add an activity.");

    const activity = String(draft.activity || "").trim();
    const doneBy = String(draft.doneBy || "").trim();
    const doneOn = String(draft.doneOn || "").trim();

    if (!activity) return toast.error("Activity is required.");
    if (!doneOn) return toast.error("Done On is required.");
    if (!doneBy) return toast.error("Done By is required.");

    const item: Log = {
      _id: uid(),
      sno: logs.length + 1,
      phase: tab, // ✅ auto = current tab phase (no dropdown)
      activity,
      dueDate: String(draft.dueDate || "").trim(),
      doneOn,
      doneBy,
      status: draft.status,
      remarks: String(draft.remarks || "").trim(),
    };

    setLogs((p) => [...p, item]);
    setDraft((p) => ({ ...p, activity: "", remarks: "", status: "DONE", doneOn: nowLocalDateTime() }));
  };

  const removeLog = (_id: string) => {
    setLogs((p) => p.filter((x) => x._id !== _id).map((x, i) => ({ ...x, sno: i + 1 })));
  };

  const save = () => {
    const payload = {
      caseNo: hdr.caseNo,
      stage,
      progress: derived.pct,
      activityLogs: logs.map(({ _id, ...x }) => x),
    };
    // console.log("Workspace save:", payload);
    toast.success("Workspace updates saved.");
  };

  const Tabs = () => {
    const items: { key: any; label: string }[] = [
      { key: "OVERVIEW", label: "Overview" },
      { key: "PRE_JOINING", label: "Pre-Joining" },
      { key: "JOINING_DAY", label: "Joining Day" },
      { key: "INDUCTION", label: "Induction" },
      { key: "PROBATION", label: "Probation" },
      { key: "TIMELINE", label: "Timeline" },
    ];
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <button
            key={it.key}
            type="button"
            onClick={() => setTab(it.key)}
            className={cn(
              "border px-3 py-1 text-xs rounded-none",
              tab === it.key ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
            )}
          >
            {it.label}
          </button>
        ))}
      </div>
    );
  };

  const InfoBox = ({ label, value, icon }: { label: string; value: any; icon?: any }) => {
    const I = icon;
    return (
      <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {I ? <I className="w-4 h-4" /> : null}
          <span>{label}</span>
        </div>
        <div className="mt-1 text-xs font-medium text-foreground break-words">{String(value ?? "—")}</div>
      </div>
    );
  };

  return (
    <div className="w-full h-full bg-[hsl(var(--background))]">
      <div className="max-w-7xl mx-auto p-3 md:p-4">
        {/* TOP BAR */}
        <div className="border bg-[hsl(var(--card))] p-3 rounded-none flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Button variant="outline" className="rounded-none h-8 px-2" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {hdr.caseNo} • {hdr.candidateName}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Stage: <span className="text-foreground font-medium">{phaseLabel(stage)}</span> •{" "}
                <span className="text-muted-foreground">Progress:</span>{" "}
                <span className="text-foreground font-medium">{derived.pct}%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="border px-2 py-1 rounded-none text-xs flex items-center gap-2">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Done</span>
              <span className="text-foreground font-medium">{derived.done}</span>
              <span className="text-muted-foreground">/</span>
              <span className="text-foreground font-medium">{derived.total}</span>
            </div>

            <Button
              variant="outline"
              className="rounded-none h-8 px-3 text-xs"
              onClick={() => setStage((s) => nextStage(s))}
              disabled={stage === "CLOSED"}
            >
              Move Next
            </Button>

            <Button variant="outline" className="rounded-none h-8 px-3 text-xs" onClick={onViewPdf}>
              <FileText className="w-4 h-4 mr-2" />
              PDF
            </Button>
          </div>
        </div>

        {/* BODY */}
        <div className="mt-3 grid grid-cols-12 gap-3">
          {/* LEFT MAIN */}
          <div className="col-span-12 lg:col-span-8 border bg-[hsl(var(--card))] rounded-none p-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Tabs />
              <Button className="rounded-none h-8 px-3 text-xs" onClick={save}>
                Save
              </Button>
            </div>

            {/* OVERVIEW */}
            {tab === "OVERVIEW" ? (
              <div className="mt-3 grid grid-cols-12 gap-3">
                <div className="col-span-12 md:col-span-6 border bg-[hsl(var(--background))] p-3 rounded-none">
                  <div className="text-xs text-muted-foreground">Blockers</div>
                  <div className="mt-1 text-xs text-foreground">
                    {derived.blocked ? (
                      <span className="text-amber-600 dark:text-amber-400 font-medium">{derived.blocked} blocked activities</span>
                    ) : (
                      <span className="text-muted-foreground">No blockers</span>
                    )}
                  </div>
                </div>

                <div className="col-span-12 md:col-span-6 border bg-[hsl(var(--background))] p-3 rounded-none">
                  <div className="text-xs text-muted-foreground">Next Suggested Action</div>
                  <div className="mt-1 text-xs text-foreground">
                    Work on <span className="font-medium">{phaseLabel(stage)}</span> items, then move stage.
                  </div>
                </div>

                <div className="col-span-12 border rounded-none overflow-hidden">
                  <div className="w-full overflow-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead className="bg-[hsl(var(--background))]">
                        <tr>
                          <th className="border p-2 text-left w-[60px]">S.No</th>
                          <th className="border p-2 text-left w-[140px]">Phase</th>
                          <th className="border p-2 text-left min-w-[280px]">Activity</th>
                          <th className="border p-2 text-left w-[120px]">Status</th>
                          <th className="border p-2 text-left w-[160px]">Done By</th>
                          <th className="border p-2 text-left w-[180px]">Done On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {logs.map((x) => {
                          const p = pillForStatus(x.status);
                          const I = p.icon;
                          return (
                            <tr key={x._id}>
                              <td className="border p-2">{x.sno}</td>
                              <td className="border p-2">{phaseLabel(x.phase)}</td>
                              <td className="border p-2">{x.activity}</td>
                              <td className="border p-2">
                                <span className={cn("inline-flex items-center gap-1 border px-2 py-[2px] rounded-none", p.cls)}>
                                  <I className="w-4 h-4" />
                                  {p.label}
                                </span>
                              </td>
                              <td className="border p-2">{x.doneBy || "—"}</td>
                              <td className="border p-2">{x.doneOn || "—"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : null}

            {/* PHASE TABS (AUTO PHASE = TAB) */}
            {tab !== "OVERVIEW" && tab !== "TIMELINE" ? (
              <div className="mt-3">
                <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
                  <div className="text-xs text-muted-foreground">
                    Add activity for <span className="text-foreground font-medium">{phaseLabel(currentPhase)}</span>
                  </div>

                  <div className="mt-2 grid grid-cols-12 gap-3">
                    <div className="col-span-12 md:col-span-5">
                      <label className="text-xs text-muted-foreground">Activity</label>
                      <input
                        value={draft.activity}
                        onChange={(e) => setDraft((p) => ({ ...p, activity: e.target.value }))}
                        placeholder={`What was done in ${phaseLabel(currentPhase)}...`}
                        className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                      />
                    </div>

                    <div className="col-span-12 md:col-span-2">
                      <label className="text-xs text-muted-foreground">Due (optional)</label>
                      <input
                        type="date"
                        value={draft.dueDate || ""}
                        onChange={(e) => setDraft((p) => ({ ...p, dueDate: e.target.value }))}
                        className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                      />
                    </div>

                    <div className="col-span-12 md:col-span-2">
                      <label className="text-xs text-muted-foreground">Done On</label>
                      <input
                        type="datetime-local"
                        value={draft.doneOn}
                        onChange={(e) => setDraft((p) => ({ ...p, doneOn: e.target.value }))}
                        className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                      />
                    </div>

                    <div className="col-span-12 md:col-span-1">
                      <label className="text-xs text-muted-foreground">Status</label>
                      <select
                        value={draft.status}
                        onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value as Status }))}
                        className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                      >
                        <option value="DONE">Done</option>
                        <option value="BLOCKED">Blocked</option>
                        <option value="NA">N/A</option>
                        <option value="PENDING">Pending</option>
                      </select>
                    </div>

                    <div className="col-span-12 md:col-span-2">
                      <label className="text-xs text-muted-foreground">Done By</label>
                      <input
                        value={draft.doneBy}
                        onChange={(e) => setDraft((p) => ({ ...p, doneBy: e.target.value }))}
                        placeholder="HR / Manager / IT / Candidate"
                        className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                      />
                    </div>

                    <div className="col-span-12 md:col-span-10">
                      <label className="text-xs text-muted-foreground">Remarks (optional)</label>
                      <input
                        value={draft.remarks || ""}
                        onChange={(e) => setDraft((p) => ({ ...p, remarks: e.target.value }))}
                        className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                      />
                    </div>

                    <div className="col-span-12 md:col-span-2 flex items-end justify-end">
                      <Button className="rounded-none h-9 px-3 text-xs flex items-center gap-2" onClick={addLog}>
                        <Plus className="w-4 h-4" />
                        Add
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="mt-3 border rounded-none overflow-hidden">
                  <div className="w-full overflow-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead className="bg-[hsl(var(--background))]">
                        <tr>
                          <th className="border p-2 text-left w-[60px]">S.No</th>
                          <th className="border p-2 text-left min-w-[260px]">Activity</th>
                          <th className="border p-2 text-left w-[120px]">Status</th>
                          <th className="border p-2 text-left w-[140px]">Due</th>
                          <th className="border p-2 text-left w-[160px]">Done By</th>
                          <th className="border p-2 text-left w-[180px]">Done On</th>
                          <th className="border p-2 text-left min-w-[220px]">Remarks</th>
                          <th className="border p-2 text-left w-[70px]"> </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.length ? (
                          filtered.map((x) => {
                            const p = pillForStatus(x.status);
                            const I = p.icon;
                            return (
                              <tr key={x._id}>
                                <td className="border p-2">{x.sno}</td>
                                <td className="border p-2">{x.activity}</td>
                                <td className="border p-2">
                                  <span className={cn("inline-flex items-center gap-1 border px-2 py-[2px] rounded-none", p.cls)}>
                                    <I className="w-4 h-4" />
                                    {p.label}
                                  </span>
                                </td>
                                <td className="border p-2">{x.dueDate || "—"}</td>
                                <td className="border p-2">{x.doneBy || "—"}</td>
                                <td className="border p-2">{x.doneOn || "—"}</td>
                                <td className="border p-2">{x.remarks || "—"}</td>
                                <td className="border p-2">
                                  <button
                                    type="button"
                                    className="border px-2 py-1 rounded-none hover:border-red-600 hover:text-red-600"
                                    onClick={() => removeLog(x._id)}
                                    title="Remove"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td className="border p-3 text-xs text-muted-foreground" colSpan={8}>
                              No activities in this phase yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : null}

            {/* TIMELINE */}
            {tab === "TIMELINE" ? (
              <div className="mt-3 border rounded-none overflow-hidden">
                <div className="w-full overflow-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead className="bg-[hsl(var(--background))]">
                      <tr>
                        <th className="border p-2 text-left w-[60px]">S.No</th>
                        <th className="border p-2 text-left w-[140px]">Phase</th>
                        <th className="border p-2 text-left min-w-[260px]">Activity</th>
                        <th className="border p-2 text-left w-[120px]">Status</th>
                        <th className="border p-2 text-left w-[160px]">Done By</th>
                        <th className="border p-2 text-left w-[180px]">Done On</th>
                        <th className="border p-2 text-left min-w-[220px]">Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs
                        .slice()
                        .sort((a, b) => String(b.doneOn || "").localeCompare(String(a.doneOn || "")))
                        .map((x) => {
                          const p = pillForStatus(x.status);
                          const I = p.icon;
                          return (
                            <tr key={x._id}>
                              <td className="border p-2">{x.sno}</td>
                              <td className="border p-2">{phaseLabel(x.phase)}</td>
                              <td className="border p-2">{x.activity}</td>
                              <td className="border p-2">
                                <span className={cn("inline-flex items-center gap-1 border px-2 py-[2px] rounded-none", p.cls)}>
                                  <I className="w-4 h-4" />
                                  {p.label}
                                </span>
                              </td>
                              <td className="border p-2">{x.doneBy || "—"}</td>
                              <td className="border p-2">{x.doneOn || "—"}</td>
                              <td className="border p-2">{x.remarks || "—"}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="col-span-12 lg:col-span-4 border bg-[hsl(var(--card))] rounded-none p-3">
            <div className="text-sm font-semibold">Case Info</div>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <InfoBox label="Business Unit" value={hdr.businessUnit} icon={Building2} />
              <InfoBox label="Position" value={hdr.position} icon={Briefcase} />
              <InfoBox label="Joining Date" value={hdr.joiningDate} icon={CalendarClock} />
              <InfoBox label="Manager" value={hdr.manager} icon={User} />
              <InfoBox label="HR Owner" value={hdr.hrOwner} icon={User} />
              <InfoBox label="Templates" value={`Checklist: ${hdr.templates.checklist}\nFormalities: ${hdr.templates.formalities}\nInduction: ${hdr.templates.induction}\nProbation: ${hdr.templates.probation}`} icon={Layers} />
              {hdr.notes ? <InfoBox label="Notes" value={hdr.notes} /> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(OnboardingWorkspacePanel as any).formMeta = formMeta;
