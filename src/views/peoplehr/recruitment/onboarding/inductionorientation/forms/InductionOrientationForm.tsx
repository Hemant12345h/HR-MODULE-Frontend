// peoplehr/recruitment/onboarding/inductionorientation/forms/InductionOrientationForm.tsx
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
  title: "Induction Session",
  subtitle: "Define induction/orientation session agenda and materials.",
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

export default function InductionOrientationForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [agenda, setAgenda] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Induction Session", "Create a reusable session (agenda + materials).");
    else if (action === "clone") onTitleChange("Clone Induction Session", "Copy session and adjust agenda.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.sessionCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      sessionCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.sessionCode as FieldValue) ?? "",
      sessionTitle: (row?.sessionTitle as FieldValue) ?? "",
      category: (row?.category as FieldValue) ?? "General",

      isDefault: (row?.isDefault as FieldValue) ?? "no",
      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",

      trainer: (row?.trainer as FieldValue) ?? "",
      location: (row?.location as FieldValue) ?? "",
      durationMins: (row?.durationMins as FieldValue) ?? 60,

      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existing = (row as any)?.agenda as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      setAgenda(
        existing.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          topic: x?.topic || "",
          owner: x?.owner || "HR",
          mins: x?.mins ?? 10,
          mandatory: x?.mandatory ?? "yes",
          materials: x?.materials || "",
        }))
      );
    } else {
      setAgenda([
        { _id: uid(), topic: "Welcome + introductions", owner: "HR", mins: 10, mandatory: "yes", materials: "" },
        { _id: uid(), topic: "Company overview + culture", owner: "HR", mins: 20, mandatory: "yes", materials: "Deck / Video" },
        { _id: uid(), topic: "Policies + compliance briefing", owner: "HR", mins: 15, mandatory: "yes", materials: "Policy PDF" },
        { _id: uid(), topic: "IT access + tools setup", owner: "IT", mins: 15, mandatory: "no", materials: "Checklist" },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Session Header", name: "h1", col: 12 },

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
      { name: "sessionCode", label: "Session Code", type: "text", col: 3, value: form.sessionCode ?? "", required: true, placeholder: "IND-0014" },
      { name: "sessionTitle", label: "Session Title", type: "text", col: 4, value: form.sessionTitle ?? "", required: true, placeholder: "Safety Induction (Site)" },

      { type: "header", label: "Session Details", name: "h2", col: 12 },

      {
        name: "category",
        label: "Category",
        type: "select",
        col: 3,
        value: form.category ?? "General",
        options: [
          { label: "General", value: "General" },
          { label: "Safety", value: "Safety" },
          { label: "IT", value: "IT" },
          { label: "Compliance", value: "Compliance" },
          { label: "Operations", value: "Operations" },
          { label: "Archive", value: "Archive" },
        ],
      },
      { name: "trainer", label: "Trainer", type: "text", col: 3, value: form.trainer ?? "", placeholder: "HR Manager / Safety Officer" },
      { name: "location", label: "Location", type: "text", col: 4, value: form.location ?? "", placeholder: "HQ / Site / Online" },
      { name: "durationMins", label: "Duration (mins)", type: "number", col: 2, value: form.durationMins ?? 60, placeholder: "60" },

      { type: "header", label: "Rules", name: "h3", col: 12 },
      {
        name: "isDefault",
        label: "Default Session",
        type: "select",
        col: 2,
        value: form.isDefault ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      { name: "effectiveFrom", label: "Effective From", type: "text", col: 3, value: form.effectiveFrom ?? "2025-01-01", placeholder: "YYYY-MM-DD" },
      { type: "header", label: "Notes", name: "h4", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Internal notes / session guidance." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "topic", label: "Agenda Topic", type: "text", required: true, grid: "minmax(360px,1fr)", placeholder: "Company overview..." },
      {
        key: "owner",
        label: "Owner",
        type: "select",
        required: true,
        grid: "180px",
        options: [
          { label: "HR", value: "HR" },
          { label: "IT", value: "IT" },
          { label: "Admin", value: "Admin" },
          { label: "Security", value: "Security" },
          { label: "Operations", value: "Operations" },
          { label: "Finance", value: "Finance" },
        ],
      },
      { key: "mins", label: "Minutes", type: "number", grid: "140px", placeholder: "10" },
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
      { key: "materials", label: "Materials", type: "text", grid: "minmax(260px,1fr)", placeholder: "Deck / PDF / Link" },
    ],
    []
  );

  const validateRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.topic || "").trim()) e.topic = "Required";
    if (!String(r.owner || "").trim()) e.owner = "Required";
    if (!String(r.mandatory || "").trim()) e.mandatory = "Required";
    const m = Number(r.mins ?? 0);
    if (!Number.isFinite(m) || m < 0) e.mins = ">= 0";
    return e;
  };

  const derived = useMemo(() => {
    const total = agenda.length;
    const mandatory = agenda.filter((x) => String(x.mandatory || "").toLowerCase() === "yes").length;
    const totalMins = agenda.reduce((sum, x) => sum + (Number(x.mins ?? 0) || 0), 0);
    return { total, mandatory, totalMins };
  }, [agenda]);

  const submitForm = () => {
    const code = String(form.sessionCode || "").trim();
    const title = String(form.sessionTitle || "").trim();

    if (!code || !title) {
      toast.error("Session Code and Session Title are required.");
      return;
    }

    if (!agenda.length) {
      toast.error("Add at least 1 agenda topic.");
      return;
    }

    if (agenda.some((x) => Object.keys(validateRow(x)).length)) {
      toast.error("Fix agenda rows.");
      return;
    }

    const payload = {
      ...form,
      agenda: agenda.map((r, i) => ({ sno: i + 1, ...r })),
      totalTopics: derived.total,
      mandatoryTopics: derived.mandatory,
      agendaMins: derived.totalMins,
    };

    // console.log("Submitting induction session:", payload, "action:", action);
    toast.success(action === "new" || action === "clone" ? "Session saved." : "Session updated.");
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
            title="Session Agenda"
            subtitle="Split the session into clear topics. Add owner + minutes + materials."
            columns={cols}
            rows={agenda}
            onChange={setAgenda}
            createEmptyRow={() => ({ topic: "", owner: "HR", mins: 10, mandatory: "yes", materials: "" })}
            validateRow={validateRow}
            maxRows={100}
            showSno
            footerRight={
              <div className="text-xs text-muted-foreground flex items-center gap-3">
                <span>
                  Topics: <span className="text-foreground font-medium">{derived.total}</span>
                </span>
                <span>
                  Mandatory: <span className="text-foreground font-medium">{derived.mandatory}</span>
                </span>
                <span>
                  Total mins: <span className="text-foreground font-medium">{derived.totalMins}</span>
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

(InductionOrientationForm as any).formMeta = formMeta;
