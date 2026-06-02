// peoplehr/organization/policies/performancecycles/PerformanceCycleForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AddRowTablePro  from "@/compos/AddRowTablePro/AddRowTablePro";
import type { AddRowColumn, AddRowRecord } from "@/compos/AddRowTablePro/types";

export const formMeta = {
  title: "Performance Cycle",
  subtitle: "Configure cycle period, stages, and eligibility mapping.",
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

export default function PerformanceCycleForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [stages, setStages] = useState<AddRowRecord[]>([]);
  const [eligibility, setEligibility] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Performance Cycle", "Create a new appraisal cycle.");
    else if (action === "clone") onTitleChange("Clone Performance Cycle", "Copy an existing cycle and adjust dates.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.cycleCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      cycleCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.cycleCode as FieldValue) ?? "",
      cycleName: (row?.cycleName as FieldValue) ?? "",
      frequency: (row?.frequency as FieldValue) ?? "Half Yearly",
      method: (row?.method as FieldValue) ?? "Goals + Competencies",

      defaultCycle: (row?.defaultCycle as FieldValue) ?? "no",
      periodFrom: (row?.periodFrom as FieldValue) ?? "2025-04-01",
      periodTo: (row?.periodTo as FieldValue) ?? "2025-09-30",

      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const rowStages = (row as any)?.stages as any[] | undefined;
    const rowElig = (row as any)?.eligibility as any[] | undefined;

    if (Array.isArray(rowStages) && rowStages.length) {
      setStages(
        rowStages.map((s, i) => ({
          _id: s?._id || `${uid()}_${i}`,
          stage: s?.stage || "",
          from: s?.from || "",
          to: s?.to || "",
          owner: s?.owner || "",
          lockAfter: s?.lockAfter ?? 0,
        }))
      );
    } else {
      setStages([
        { _id: uid(), stage: "Goal Setting", from: "2025-04-01", to: "2025-04-30", owner: "Employee", lockAfter: 2 },
        { _id: uid(), stage: "Manager Review", from: "2025-05-01", to: "2025-05-20", owner: "Manager", lockAfter: 2 },
        { _id: uid(), stage: "HR Calibration", from: "2025-05-21", to: "2025-05-31", owner: "HR", lockAfter: 0 },
      ]);
    }

    if (Array.isArray(rowElig) && rowElig.length) {
      setEligibility(
        rowElig.map((e, i) => ({
          _id: e?._id || `${uid()}_${i}`,
          scope: e?.scope || "All Confirmed",
          department: e?.department || "All",
          grade: e?.grade || "All",
          location: e?.location || "All",
          remarks: e?.remarks || "",
        }))
      );
    } else {
      setEligibility([{ _id: uid(), scope: "All Confirmed", department: "All", grade: "All", location: "All", remarks: "" }]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Cycle Header", name: "h1", col: 12 },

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
      {
        name: "cycleCode",
        label: "Cycle Code",
        type: "text",
        col: 2,
        value: form.cycleCode ?? "",
        placeholder: "FY25-H1, FY25-Q2…",
        required: true,
      },
      {
        name: "cycleName",
        label: "Cycle Name",
        type: "text",
        col: 5,
        value: form.cycleName ?? "",
        placeholder: "FY25 Half Year (H1)",
        required: true,
      },

      { type: "header", label: "Cycle Settings", name: "h2", col: 12 },

      {
        name: "frequency",
        label: "Frequency",
        type: "select",
        col: 3,
        value: form.frequency ?? "Half Yearly",
        options: [
          { label: "Yearly", value: "Yearly" },
          { label: "Half Yearly", value: "Half Yearly" },
          { label: "Quarterly", value: "Quarterly" },
          { label: "Monthly", value: "Monthly" },
          { label: "Custom", value: "Custom" },
        ],
      },
      {
        name: "method",
        label: "Method",
        type: "select",
        col: 4,
        value: form.method ?? "Goals + Competencies",
        options: [
          { label: "Goals Only", value: "Goals Only" },
          { label: "Competencies Only", value: "Competencies Only" },
          { label: "Goals + Competencies", value: "Goals + Competencies" },
          { label: "Legacy Form", value: "Legacy Form" },
        ],
      },
      {
        name: "defaultCycle",
        label: "Default Cycle",
        type: "select",
        col: 2,
        value: form.defaultCycle ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },

      { type: "header", label: "Period", name: "h3", col: 12 },

      {
        name: "periodFrom",
        label: "Period From",
        type: "text",
        col: 3,
        value: form.periodFrom ?? "",
        placeholder: "YYYY-MM-DD",
        required: true,
      },
      {
        name: "periodTo",
        label: "Period To",
        type: "text",
        col: 3,
        value: form.periodTo ?? "",
        placeholder: "YYYY-MM-DD",
        required: true,
      },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        col: 12,
        value: form.notes ?? "",
        placeholder: "Internal notes (HR/Admin).",
      },
    ];
  }, [form]);

  const stageCols: AddRowColumn[] = useMemo(
    () => [
      { key: "stage", label: "Stage", type: "text", required: true, grid: "minmax(220px,1fr)", placeholder: "Goal Setting" },
      { key: "from", label: "From", type: "date", required: true, grid: "170px" },
      { key: "to", label: "To", type: "date", required: true, grid: "170px" },
      {
        key: "owner",
        label: "Owner",
        type: "select",
        required: true,
        grid: "180px",
        options: [
          { label: "Employee", value: "Employee" },
          { label: "Manager", value: "Manager" },
          { label: "HR", value: "HR" },
          { label: "Admin", value: "Admin" },
        ],
      },
      { key: "lockAfter", label: "Lock After (days)", type: "number", grid: "180px" },
    ],
    []
  );

  const eligCols: AddRowColumn[] = useMemo(
    () => [
      {
        key: "scope",
        label: "Scope",
        type: "select",
        required: true,
        grid: "minmax(220px,1fr)",
        options: [
          { label: "All Confirmed", value: "All Confirmed" },
          { label: "Probation", value: "Probation" },
          { label: "Contract", value: "Contract" },
          { label: "Interns", value: "Interns" },
          { label: "All Employees", value: "All Employees" },
        ],
      },
      { key: "department", label: "Department", type: "text", grid: "minmax(220px,1fr)", placeholder: "All / HR / IT" },
      { key: "grade", label: "Grade", type: "text", grid: "160px", placeholder: "All / G1 / G2" },
      { key: "location", label: "Location", type: "text", grid: "180px", placeholder: "All / India / UAE" },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(240px,1fr)", placeholder: "Optional note" },
    ],
    []
  );

  const validateStage = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.stage || "").trim()) e.stage = "Stage is required";
    if (!String(r.from || "").trim()) e.from = "From is required";
    if (!String(r.to || "").trim()) e.to = "To is required";
    if (!String(r.owner || "").trim()) e.owner = "Owner is required";
    return e;
  };

  const validateElig = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.scope || "").trim()) e.scope = "Scope is required";
    return e;
  };

  const submitForm = () => {
    const code = String(form.cycleCode || "").trim();
    const name = String(form.cycleName || "").trim();
    if (!code || !name) {
      toast.error("Cycle Code and Cycle Name are required.");
      return;
    }

    if (!stages.length || stages.some((s) => Object.keys(validateStage(s)).length)) {
      toast.error("Fix stage rows (Stage + From + To + Owner required).");
      return;
    }

    if (!eligibility.length || eligibility.some((e) => Object.keys(validateElig(e)).length)) {
      toast.error("Fix eligibility rows (Scope required).");
      return;
    }

    const payload = {
      ...form,
      stages: stages.map((s, i) => ({ sno: i + 1, ...s })),
      eligibility: eligibility.map((e, i) => ({ sno: i + 1, ...e })),
    };

    console.log("Submitting performance cycle:", payload, "action:", action);
    toast.success(action === "new" || action === "clone" ? "Cycle saved." : "Cycle updated.");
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
            title="Stages"
            subtitle="Define cycle timeline (stages and owners)."
            columns={stageCols}
            rows={stages}
            onChange={setStages}
            createEmptyRow={() => ({
              stage: "",
              from: "",
              to: "",
              owner: "Employee",
              lockAfter: 0,
            })}
            validateRow={validateStage}
            maxRows={30}
            showSno
          />

          <AddRowTablePro
            title="Eligibility"
            subtitle="Who participates in this cycle."
            columns={eligCols}
            rows={eligibility}
            onChange={setEligibility}
            createEmptyRow={() => ({
              scope: "All Confirmed",
              department: "All",
              grade: "All",
              location: "All",
              remarks: "",
            })}
            validateRow={validateElig}
            maxRows={200}
            showSno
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

(PerformanceCycleForm as any).formMeta = formMeta;
