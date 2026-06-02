// peoplehr/recruitment/onboarding/probationmanagement/forms/ProbationManagementForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AddRowTablePro from "@/compos/AddRowTablePro/AddRowTablePro";
import type { AddRowColumn, AddRowRecord } from "@/compos/AddRowTablePro/types";

export const formMeta = {
  title: "Probation Plan",
  subtitle: "Define probation timeline and review milestones.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit" | "clone"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function ProbationManagementForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [milestones, setMilestones] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Probation Plan", "Create a probation review plan (milestones + criteria).");
    else if (action === "clone") onTitleChange("Clone Probation Plan", "Copy plan and adjust milestones.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.planCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      planCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.planCode as FieldValue) ?? "",
      planName: (row?.planName as FieldValue) ?? "",
      category: (row?.category as FieldValue) ?? "General",

      isDefault: (row?.isDefault as FieldValue) ?? "no",
      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",

      durationDays: (row?.durationDays as FieldValue) ?? 90,
      owner: (row?.owner as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existing = (row as any)?.milestones as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      setMilestones(
        existing.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          milestone: x?.milestone || "",
          dayNo: x?.dayNo ?? 30,
          reviewer: x?.reviewer || "Hiring Manager",
          mandatory: x?.mandatory ?? "yes",
          criteria: x?.criteria || "",
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setMilestones([
        { _id: uid(), milestone: "30-Day Check-in", dayNo: 30, reviewer: "Hiring Manager", mandatory: "yes", criteria: "Role understanding, attendance, communication", remarks: "" },
        { _id: uid(), milestone: "60-Day Check-in", dayNo: 60, reviewer: "Hiring Manager", mandatory: "yes", criteria: "Delivery, teamwork, initiative", remarks: "" },
        { _id: uid(), milestone: "90-Day Confirmation Review", dayNo: 90, reviewer: "HRBP", mandatory: "yes", criteria: "Overall performance + recommendation", remarks: "" },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Plan Header", name: "h1", col: 12 },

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
        name: "businessUnit",
        label: "Business Unit",
        type: "select",
        col: 3,
        value: form.businessUnit ?? "Corporate",
        options: [
          { label: "Corporate", value: "Corporate" },
          { label: "Operations", value: "Operations" },
          { label: "Manufacturing", value: "Manufacturing" },
          { label: "All Units", value: "All Units" },
        ],
      },
      { name: "planCode", label: "Plan Code", type: "text", col: 3, value: form.planCode ?? "", required: true, placeholder: "PROB-0010" },
      { name: "planName", label: "Plan Name", type: "text", col: 4, value: form.planName ?? "", required: true, placeholder: "Standard 90-Day Probation Plan" },

      { type: "header", label: "Rules", name: "h2", col: 12 },

      {
        name: "category",
        label: "Category",
        type: "select",
        col: 3,
        value: form.category ?? "General",
        options: [
          { label: "General", value: "General" },
          { label: "Operations", value: "Operations" },
          { label: "Interns", value: "Interns" },
          { label: "Contract", value: "Contract" },
          { label: "Archive", value: "Archive" },
        ],
      },
      {
        name: "isDefault",
        label: "Default Plan",
        type: "select",
        col: 2,
        value: form.isDefault ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      { name: "effectiveFrom", label: "Effective From", type: "text", col: 3, value: form.effectiveFrom ?? "2025-01-01", placeholder: "YYYY-MM-DD" },
      { name: "durationDays", label: "Duration (days)", type: "number", col: 2, value: form.durationDays ?? 90, placeholder: "90" },
      { name: "owner", label: "Owner", type: "text", col: 2, value: form.owner ?? "", placeholder: "HRBP / HR Ops" },

      { type: "header", label: "Notes", name: "h3", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Internal guidance for managers/HR." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "milestone", label: "Milestone", type: "text", required: true, grid: "minmax(260px,1fr)", placeholder: "30-Day Check-in" },
      { key: "dayNo", label: "Day No", type: "number", required: true, grid: "120px", placeholder: "30" },
      {
        key: "reviewer",
        label: "Reviewer",
        type: "select",
        required: true,
        grid: "180px",
        options: [
          { label: "Hiring Manager", value: "Hiring Manager" },
          { label: "HRBP", value: "HRBP" },
          { label: "Department Head", value: "Department Head" },
          { label: "HR Ops", value: "HR Ops" },
        ],
      },
      {
        key: "mandatory",
        label: "Mandatory",
        type: "select",
        required: true,
        grid: "140px",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
      },
      { key: "criteria", label: "Criteria", type: "text", grid: "minmax(260px,1fr)", placeholder: "Delivery, communication..." },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(220px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.milestone || "").trim()) e.milestone = "Required";
    const d = Number(r.dayNo ?? 0);
    if (!Number.isFinite(d) || d <= 0) e.dayNo = "> 0";
    if (!String(r.reviewer || "").trim()) e.reviewer = "Required";
    if (!String(r.mandatory || "").trim()) e.mandatory = "Required";
    return e;
  };

  const derived = useMemo(() => {
    const total = milestones.length;
    const mandatory = milestones.filter((x) => String(x.mandatory || "").toLowerCase() === "yes").length;
    const lastDay = milestones.reduce((m, x) => Math.max(m, Number(x.dayNo ?? 0) || 0), 0);
    return { total, mandatory, lastDay };
  }, [milestones]);

  const submitForm = () => {
    const code = String(form.planCode || "").trim();
    const name = String(form.planName || "").trim();

    if (!code || !name) {
      toast.error("Plan Code and Plan Name are required.");
      return;
    }

    if (!milestones.length) {
      toast.error("Add at least 1 milestone.");
      return;
    }

    if (milestones.some((x) => Object.keys(validateRow(x)).length)) {
      toast.error("Fix milestone rows.");
      return;
    }

    const payload = {
      ...form,
      milestones: milestones.map((r, i) => ({ sno: i + 1, ...r })),
      milestonesCount: derived.total,
      mandatoryMilestones: derived.mandatory,
      lastMilestoneDay: derived.lastDay,
    };

    // console.log("Submitting probation plan:", payload, "action:", action);
    toast.success(action === "new" || action === "clone" ? "Plan saved." : "Plan updated.");
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm
            layout={12}
            fields={fields}
            onChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
          />

          <AddRowTablePro
            title="Milestones"
            subtitle="Define review checkpoints. Keep day numbers aligned with plan duration."
            columns={cols}
            rows={milestones}
            onChange={setMilestones}
            createEmptyRow={() => ({ milestone: "", dayNo: 30, reviewer: "Hiring Manager", mandatory: "yes", criteria: "", remarks: "" })}
            validateRow={validateRow}
            maxRows={50}
            showSno
            footerRight={
              <div className="text-xs text-muted-foreground flex items-center gap-3">
                <span>
                  Total: <span className="text-foreground font-medium">{derived.total}</span>
                </span>
                <span>
                  Mandatory: <span className="text-foreground font-medium">{derived.mandatory}</span>
                </span>
                <span>
                  Last Day: <span className="text-foreground font-medium">{derived.lastDay}</span>
                </span>
              </div>
            }
          />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submitForm}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(ProbationManagementForm as any).formMeta = formMeta;
