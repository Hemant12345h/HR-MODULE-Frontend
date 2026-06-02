"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { SHIFTS, TEAMS } from "./ShiftAssignmentsGrid";

export const shiftAssignmentFormMeta = {
  title: "Assign Shift to Team",
  subtitle: "Create / edit assignment with effective dates. Timeline appears in Info drawer.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // new | edit | clone
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `asg_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function ShiftAssignmentForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Assignment", "Assign a shift to a team.");
    else if (action === "clone") onTitleChange("Clone Assignment", "Copy assignment and adjust effective period.");
    else onTitleChange(shiftAssignmentFormMeta.title, shiftAssignmentFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseTeam = String((row as any)?.teamCode || (TEAMS[0]?.code ?? ""));
    const baseShift = String((row as any)?.shiftCode || (SHIFTS[0]?.code ?? ""));

    setForm({
      assignmentId: action === "new" ? uid() : String((row as any)?.assignmentId || uid()),
      status: (row as any)?.status ?? "active",
      businessUnit: (row as any)?.businessUnit ?? (TEAMS.find((t) => t.code === baseTeam)?.businessUnit || "Corporate"),
      site: (row as any)?.site ?? (TEAMS.find((t) => t.code === baseTeam)?.site || "Ahmedabad"),

      teamCode: action === "clone" ? baseTeam : baseTeam,
      shiftCode: action === "clone" ? baseShift : baseShift,

      effectiveFrom: (row as any)?.effectiveFrom ?? ymdToday(),
      effectiveTo: (row as any)?.effectiveTo ?? "",
      notes: (row as any)?.notes ?? "",
    });
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Assignment Header", name: "h1", col: 12 },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 2,
        value: form.status ?? "active",
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
      },
      {
        name: "assignmentId",
        label: "Assignment ID (Auto)",
        type: "text",
        col: 4,
        value: form.assignmentId ?? "",
        placeholder: "Auto",
      },

      { type: "header", label: "Team & Shift", name: "h2", col: 12 },

      {
        name: "teamCode",
        label: "Team",
        type: "select",
        col: 4,
        value: form.teamCode ?? "",
        required: true,
        options: TEAMS.map((t) => ({ label: `${t.code} • ${t.name}`, value: t.code })),
      },
      {
        name: "shiftCode",
        label: "Shift",
        type: "select",
        col: 4,
        value: form.shiftCode ?? "",
        required: true,
        options: SHIFTS.map((s) => ({ label: `${s.code} • ${s.name} (${s.inTime}-${s.outTime})`, value: s.code })),
      },

      {
        name: "businessUnit",
        label: "Business Unit",
        type: "select",
        col: 2,
        value: form.businessUnit ?? "Corporate",
        options: [
          { label: "Corporate", value: "Corporate" },
          { label: "Operations", value: "Operations" },
          { label: "Manufacturing", value: "Manufacturing" },
          { label: "All Units", value: "All Units" },
        ],
      },
      {
        name: "site",
        label: "Site",
        type: "select",
        col: 2,
        value: form.site ?? "Ahmedabad",
        options: [
          { label: "Ahmedabad", value: "Ahmedabad" },
          { label: "Mundra", value: "Mundra" },
          { label: "Surat", value: "Surat" },
          { label: "Vizag", value: "Vizag" },
        ],
      },

      { type: "header", label: "Effective Period", name: "h3", col: 12 },

      {
        name: "effectiveFrom",
        label: "Effective From",
        type: "text",
        col: 3,
        value: form.effectiveFrom ?? "",
        placeholder: "YYYY-MM-DD",
        required: true,
      },
      {
        name: "effectiveTo",
        label: "Effective To",
        type: "text",
        col: 3,
        value: form.effectiveTo ?? "",
        placeholder: "YYYY-MM-DD (optional)",
      },

      { type: "header", label: "Notes", name: "h4", col: 12 },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        col: 12,
        value: form.notes ?? "",
        placeholder: "Why changed / approvals / remarks.",
      },
    ];
  }, [form]);

  const derivedTeam = useMemo(() => TEAMS.find((t) => t.code === String(form.teamCode || "")), [form.teamCode]);
  const derivedShift = useMemo(() => SHIFTS.find((s) => s.code === String(form.shiftCode || "")), [form.shiftCode]);

  const submit = () => {
    const teamCode = String(form.teamCode || "").trim();
    const shiftCode = String(form.shiftCode || "").trim();
    const from = String(form.effectiveFrom || "").trim();
    if (!teamCode || !shiftCode || !from) return toast.error("Team, Shift and Effective From are required.");

    const payload = {
      ...form,
      teamName: derivedTeam?.name || "",
      shiftName: derivedShift?.name || "",
      shiftIn: derivedShift?.inTime || "",
      shiftOut: derivedShift?.outTime || "",
    };

    toast.success(action === "edit" ? "Assignment updated." : "Assignment saved.");
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm layout={12} fields={fields} onChange={(name, value) => setForm((p) => ({ ...p, [name]: value }))} />

          {/* quick preview */}
          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <div className="text-[13px] font-semibold">Preview</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              Team:{" "}
              <span className="text-foreground font-medium">
                {derivedTeam ? `${derivedTeam.code} • ${derivedTeam.name}` : "—"}
              </span>
              <span className="mx-2">•</span>
              Shift:{" "}
              <span className="text-foreground font-medium">
                {derivedShift ? `${derivedShift.code} • ${derivedShift.name} (${derivedShift.inTime}-${derivedShift.outTime})` : "—"}
              </span>
              <span className="mx-2">•</span>
              Period:{" "}
              <span className="text-foreground font-medium">
                {String(form.effectiveFrom || "—")} {String(form.effectiveTo || "").trim() ? `→ ${String(form.effectiveTo)}` : ""}
              </span>
            </div>
          </div>

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submit}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(ShiftAssignmentForm as any).formMeta = shiftAssignmentFormMeta;
