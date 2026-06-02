// peoplehr/recruitment/onboarding/onboardingcases/forms/OnboardingCasesForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { CalendarClock, User, Briefcase, Building2, Layers, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import SmartDatePicker from "@/compos/other/SmartDatePicker";
import SmartDateTimePicker from "@/compos/other/SmartDateTimePicker";
import SmartSelect, { type SmartOption } from "@/compos/other/SmartSelect";
import IconButton from "@/compos/other/IconButton";

export const formMeta = {
  title: "Onboarding Case",
  subtitle: "Execution screen: header is read-only, phase auto-progresses strictly in order.",
};

type Props = {
  row?: RowData | null;
  action?: string | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

type Phase = "PRE_JOINING" | "JOINING_DAY" | "INDUCTION" | "PROBATION" | "CLOSED";
type LogStatus = "DONE" | "BLOCKED" | "NA";

type PhaseRow = {
  phase: Phase;
  sno: number;

  // due date decided elsewhere => view-only here
  dueDate?: string;

  // editable here
  doneOn: string; // "yyyy-MM-dd HH:mm"
  doneBy: string; // SmartSelect value
  status: LogStatus;
  remarks?: string;

  saved: boolean;
};

function clampPct(x: any) {
  const n = Number(x ?? 0);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function phaseLabel(p: Phase) {
  if (p === "PRE_JOINING") return "Pre-Joining";
  if (p === "JOINING_DAY") return "Joining Day";
  if (p === "INDUCTION") return "Induction";
  if (p === "PROBATION") return "Probation";
  return "Closed";
}

function nowLocalDateTimeSpace() {
  // "yyyy-MM-dd HH:mm"
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

const PHASES: Phase[] = ["PRE_JOINING", "JOINING_DAY", "INDUCTION", "PROBATION", "CLOSED"];

function toPhase(x: any): Phase {
  const v = String(x || "").toUpperCase();
  if (v === "PRE_JOINING") return "PRE_JOINING";
  if (v === "JOINING_DAY") return "JOINING_DAY";
  if (v === "INDUCTION") return "INDUCTION";
  if (v === "PROBATION") return "PROBATION";
  if (v === "CLOSED") return "CLOSED";
  return "PRE_JOINING";
}

export default function OnboardingCasesForm({ row, onClose, onTitleChange }: Props) {
  const hdr = useMemo(() => {
    const t = (row as any)?.templates || {};
    return {
      caseNo: String((row?.caseNo as any) || "—"),
      status: String((row?.status as any) || "active"),
      businessUnit: String((row?.businessUnit as any) || "—"),
      candidateName: String((row?.candidateName as any) || "—"),
      candidateEmail: String((row as any)?.candidateEmail || "—"),
      candidatePhone: String((row as any)?.candidatePhone || "—"),
      position: String((row?.position as any) || "—"),
      department: String((row as any)?.department || "—"),
      joiningDate: String((row?.joiningDate as any) || "—"),
      manager: String((row?.manager as any) || "—"),
      hrOwner: String((row?.hrOwner as any) || "—"),
      progress: clampPct((row as any)?.progress),
      notes: String((row?.notes as any) || ""),
      templates: {
        checklist: String(t.checklist || (row as any)?.checklistTemplate || "—"),
        formalities: String(t.formalities || (row as any)?.joiningFormalitiesTemplate || "—"),
        induction: String(t.induction || (row as any)?.inductionTemplate || "—"),
        probation: String(t.probation || (row as any)?.probationTemplate || "—"),
      },
    };
  }, [row]);

  const doneByOptions: SmartOption[] = useMemo(() => {
    const base = [
      hdr.hrOwner !== "—" ? { label: hdr.hrOwner, value: hdr.hrOwner } : null,
      hdr.manager !== "—" ? { label: hdr.manager, value: hdr.manager } : null,
      { label: "IT Team", value: "IT Team" },
      { label: "Admin", value: "Admin" },
      { label: "Candidate", value: "Candidate" },
    ].filter(Boolean) as SmartOption[];
    const seen = new Set<string>();
    return base.filter((x) => (seen.has(x.value) ? false : (seen.add(x.value), true)));
  }, [hdr.hrOwner, hdr.manager]);

  const existingByPhase = useMemo(() => {
    const map = new Map<Phase, any>();
    const existing = (row as any)?.activityLogs as any[] | undefined;
    if (Array.isArray(existing)) for (const x of existing) map.set(toPhase(x?.phase), x);
    return map;
  }, [row]);

  const initRows = () =>
    PHASES.map((p, idx) => {
      const ex = existingByPhase.get(p);
      const doneByDefault = hdr.hrOwner !== "—" ? hdr.hrOwner : "";
      const doneOn = String(ex?.doneOn || nowLocalDateTimeSpace()); // "yyyy-MM-dd HH:mm"
      const doneBy = String(ex?.doneBy || ex?.owner || doneByDefault);

      return {
        phase: p,
        sno: idx + 1,
        dueDate: String(ex?.dueDate || ""), // view-only
        doneOn,
        doneBy,
        status: (String(ex?.status || "DONE").toUpperCase() as LogStatus) || "DONE",
        remarks: String(ex?.remarks || ""),
        saved: Boolean(ex?.doneOn && ex?.doneBy),
      } as PhaseRow;
    });

  const [phaseRows, setPhaseRows] = useState<PhaseRow[]>(() => initRows());

  useEffect(() => {
    setPhaseRows(initRows());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingByPhase, hdr.hrOwner]);

  useEffect(() => {
    onTitleChange?.("Onboarding Case – Execution", "Due date is read-only. Use date-time picker for Done On. Save in order.");
  }, [onTitleChange]);

  const activeIndex = useMemo(() => {
    for (let i = 0; i < phaseRows.length; i++) if (!phaseRows[i].saved) return i;
    return phaseRows.length - 1;
  }, [phaseRows]);

  const stage: Phase = useMemo(() => {
    const i = phaseRows.findIndex((r) => !r.saved);
    return i === -1 ? "CLOSED" : phaseRows[i].phase;
  }, [phaseRows]);

  const derived = useMemo(() => {
    const total = phaseRows.length;
    const savedCount = phaseRows.filter((x) => x.saved).length;
    const done = phaseRows.filter((x) => x.saved && x.status === "DONE").length;
    const blocked = phaseRows.filter((x) => x.saved && x.status === "BLOCKED").length;
    const pct = total ? Math.round((savedCount / total) * 100) : 0;
    return { total, savedCount, done, blocked, pct };
  }, [phaseRows]);

  const updateRow = (idx: number, patch: Partial<PhaseRow>) => {
    setPhaseRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const saveRow = (idx: number) => {
    for (let i = 0; i < idx; i++) {
      if (!phaseRows[i].saved) return toast.error(`Complete ${phaseLabel(phaseRows[i].phase)} first.`);
    }

    const r = phaseRows[idx];
    if (r.saved) return;

    const doneOn = String(r.doneOn || "").trim();
    const doneBy = String(r.doneBy || "").trim();

    if (!doneOn) return toast.error("Done On is required.");
    if (!doneBy) return toast.error("Done By is required.");

    setPhaseRows((prev) => prev.map((x, i) => (i === idx ? { ...x, doneOn, doneBy, saved: true } : x)));
    toast.success(`${phaseLabel(r.phase)} saved.`);
  };

  const submitAll = () => {
    for (let i = 0; i < phaseRows.length; i++) {
      if (!phaseRows[i].saved) return toast.error(`Please save ${phaseLabel(phaseRows[i].phase)} first.`);
    }

    const payload = {
      caseNo: hdr.caseNo,
      stage: "CLOSED" as Phase,
      progress: 100,
      activityLogs: phaseRows.map((r) => ({
        sno: r.sno,
        phase: r.phase,
        activity: phaseLabel(r.phase),
        dueDate: String(r.dueDate || "").trim(),
        doneOn: String(r.doneOn || "").trim(), // "yyyy-MM-dd HH:mm"
        doneBy: String(r.doneBy || "").trim(),
        status: r.status,
        remarks: String(r.remarks || "").trim(),
      })),
    };

    // console.log("Submitting onboarding execution logs:", payload);
    toast.success("Onboarding updates saved.");
  };

  const InfoField = ({
    label,
    value,
    icon,
    col = "col-span-12 md:col-span-4",
  }: {
    label: string;
    value: any;
    icon?: any;
    col?: string;
  }) => {
    const Ico = icon;
    return (
      <div className={cn("border bg-[hsl(var(--card))] p-3 rounded-none", col)}>
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          {Ico ? <Ico className="w-4 h-4" /> : null}
          <span>{label}</span>
        </div>
        <div className="mt-1 text-[12px] font-medium text-foreground break-words">{String(value ?? "—")}</div>
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-4">
          {/* HEADER */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {hdr.caseNo} • {hdr.candidateName}
              </div>
              <div className="text-[12px] text-muted-foreground mt-0.5">
                Active: <span className="text-foreground font-medium">{phaseLabel(stage)}</span> • Progress:{" "}
                <span className="text-foreground font-medium">{derived.pct}%</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3">
            <InfoField label="Business Unit" value={hdr.businessUnit} icon={Building2} col="col-span-12 md:col-span-3" />
            <InfoField label="Position" value={hdr.position} icon={Briefcase} col="col-span-12 md:col-span-3" />
            <InfoField label="Joining Date" value={hdr.joiningDate} icon={CalendarClock} col="col-span-12 md:col-span-3" />
            <InfoField label="Department" value={hdr.department} icon={Layers} col="col-span-12 md:col-span-3" />

            <InfoField label="Manager" value={hdr.manager} icon={User} col="col-span-12 md:col-span-3" />
            <InfoField label="HR Owner" value={hdr.hrOwner} icon={User} col="col-span-12 md:col-span-3" />
            <InfoField label="Candidate Email" value={hdr.candidateEmail} col="col-span-12 md:col-span-3" />
            <InfoField label="Candidate Phone" value={hdr.candidatePhone} col="col-span-12 md:col-span-3" />

            <InfoField label="Checklist Template" value={hdr.templates.checklist} col="col-span-12 md:col-span-3" />
            <InfoField label="Formalities Template" value={hdr.templates.formalities} col="col-span-12 md:col-span-3" />
            <InfoField label="Induction Template" value={hdr.templates.induction} col="col-span-12 md:col-span-3" />
            <InfoField label="Probation Plan" value={hdr.templates.probation} col="col-span-12 md:col-span-3" />

            {hdr.notes ? (
              <div className="col-span-12 border bg-[hsl(var(--background))] p-3 rounded-none">
                <div className="text-[11px] text-muted-foreground">Notes</div>
                <div className="mt-1 text-[12px] text-foreground whitespace-pre-wrap">{hdr.notes}</div>
              </div>
            ) : null}
          </div>

          {/* TABLE ONLY */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-sm font-semibold">Activity Completion Logs</div>
                <div className="text-[12px] text-muted-foreground mt-0.5">
                  Saved:{" "}
                  <span className="text-foreground font-medium">
                    {derived.savedCount}/{derived.total}
                  </span>{" "}
                  • Done: <span className="text-foreground font-medium">{derived.done}</span> • Blocked:{" "}
                  <span className="text-foreground font-medium">{derived.blocked}</span>
                </div>
              </div>
            </div>

            <div className="mt-3 border rounded-none overflow-hidden">
              <div className="w-full overflow-auto">
                <table className="w-full border-collapse text-[12px]">
                  <thead className="bg-[hsl(var(--background))]">
                    <tr>
                      <th className="border p-2 text-left w-[60px]">S.No</th>
                      <th className="border p-2 text-left w-[190px]">Activity (Phase)</th>
                      <th className="border p-2 text-left w-[150px]">Due Date</th>
                      <th className="border p-2 text-left w-[200px]">Done On *</th>
                      <th className="border p-2 text-left w-[210px]">Done By *</th>
                      <th className="border p-2 text-left w-[140px]">Status</th>
                      <th className="border p-2 text-left min-w-[240px]">Remarks</th>
                      <th className="border p-2 text-left w-[70px]"></th>
                    </tr>
                  </thead>

                  <tbody>
                    {phaseRows.map((r, idx) => {
                      const enabled = idx === activeIndex && !r.saved;
                      const locked = !enabled;

                      return (
                        <tr key={r.phase} className={cn(locked ? "opacity-60" : "")}>
                          <td className="border p-2">{r.sno}</td>

                          <td className="border p-2 font-medium">{phaseLabel(r.phase)}</td>

                          {/* Due Date (always disabled) */}
                          <td className="border p-2">
                            <div className="border rounded-none px-2 h-8 flex items-center bg-transparent opacity-70">
                              22 Dec 2025
                            </div>
                          </td>

                          {/* Done On (SmartDateTimePicker) */}
                          <td className="border p-2">
                            <div className="border rounded-none px-2 h-8 flex items-center">
                              <SmartDateTimePicker
                                value={r.doneOn}
                                placeholder="Select..."
                                disabled={!enabled}
                                gap={15}
                                onChange={(v) => updateRow(idx, { doneOn: v })}
                              />
                            </div>
                          </td>

                          {/* Done By (SmartSelect) */}
                          <td className="border p-2">
                            <div className="border rounded-none px-2 h-8 flex items-center">
                              <SmartSelect
                                type="single"
                                value={r.doneBy || ""}
                                options={doneByOptions}
                                placeholder="Select person..."
                                disabled={!enabled}
                                onChange={(v) => updateRow(idx, { doneBy: String(v || "") })}
                              />
                            </div>
                          </td>

                          <td className="border p-2">
                            <Select
                              value={r.status}
                              disabled={!enabled}
                              onValueChange={(v) => updateRow(idx, { status: v as LogStatus })}
                            >
                              <SelectTrigger className="rounded-none h-8 text-[12px]">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="DONE">Done</SelectItem>
                                <SelectItem value="BLOCKED">Blocked</SelectItem>
                                <SelectItem value="NA">N/A</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>

                          <td className="border p-2">
                            <Input
                              value={r.remarks || ""}
                              disabled={!enabled}
                              onChange={(e) => updateRow(idx, { remarks: e.target.value })}
                              placeholder="Any notes / blockers / reference..."
                              className="rounded-none h-8 text-[12px]"
                            />
                          </td>

                          <td className="border p-2">
                            {r.saved ? (
                              <div className="text-[12px] font-medium">✓</div>
                            ) : (
                              <IconButton title="Save" onClick={() => saveRow(idx)} disabled={!enabled} className="rounded-none">
                                <Save className="w-4 h-4" />
                              </IconButton>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end mt-4 gap-3">
              <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
                Cancel
              </Button>
              <Button className="rounded-none" onClick={submitAll}>
                Save Updates
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(OnboardingCasesForm as any).formMeta = formMeta;
