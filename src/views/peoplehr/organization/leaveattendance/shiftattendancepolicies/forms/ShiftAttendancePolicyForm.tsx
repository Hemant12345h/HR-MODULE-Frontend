// peoplehr/organization/leaveattendance/shiftattendancepolicies/ShiftAttendancePolicyForm.tsx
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
  title: "Shift Attendance Policy",
  subtitle: "Define shifts + rules for grace, late, half-day, overtime and rounding.",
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

export default function ShiftAttendancePolicyForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [shifts, setShifts] = useState<AddRowRecord[]>([]);
  const [rules, setRules] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Shift Policy", "Create a new shift attendance policy.");
    else if (action === "clone") onTitleChange("Clone Shift Policy", "Copy an existing policy and adjust rules.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.policyCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      policyCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.policyCode as FieldValue) ?? "",
      policyName: (row?.policyName as FieldValue) ?? "",
      defaultPolicy: (row?.defaultPolicy as FieldValue) ?? "no",

      rounding: (row?.rounding as FieldValue) ?? "15 mins",
      overtimeEnabled: (row?.overtimeEnabled as FieldValue) ?? "yes",

      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",
      effectiveTo: (row?.effectiveTo as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    // Prefill shifts/rules if backend sends later; else use defaults
    const rowShifts = (row as any)?.shifts as any[] | undefined;
    const rowRules = (row as any)?.rules as any[] | undefined;

    if (Array.isArray(rowShifts) && rowShifts.length) {
      setShifts(
        rowShifts.map((s, i) => ({
          _id: s?._id || `${uid()}_${i}`,
          shiftCode: s?.shiftCode || "",
          shiftName: s?.shiftName || "",
          inTime: s?.inTime || "",
          outTime: s?.outTime || "",
          breakMins: s?.breakMins ?? 0,
        }))
      );
    } else {
      setShifts([
        { _id: uid(), shiftCode: "GEN", shiftName: "General", inTime: "09:30", outTime: "18:30", breakMins: 60 },
      ]);
    }

    if (Array.isArray(rowRules) && rowRules.length) {
      setRules(
        rowRules.map((r, i) => ({
          _id: r?._id || `${uid()}_${i}`,
          rule: r?.rule || "grace_in",
          value: r?.value ?? 0,
          remarks: r?.remarks || "",
        }))
      );
    } else {
      setRules([
        { _id: uid(), rule: "grace_in", value: 10, remarks: "Allowed late minutes without penalty" },
        { _id: uid(), rule: "late_mark_after", value: 15, remarks: "Late mark after this" },
        { _id: uid(), rule: "half_day_after", value: 180, remarks: "Half day if late exceeds this" },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Policy Header", name: "h1", col: 12 },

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
        name: "policyCode",
        label: "Policy Code",
        type: "text",
        col: 2,
        value: form.policyCode ?? "",
        placeholder: "CORP-GEN, OPS-24X7…",
        required: true,
      },
      {
        name: "policyName",
        label: "Policy Name",
        type: "text",
        col: 5,
        value: form.policyName ?? "",
        placeholder: "Corporate General Policy",
        required: true,
      },

      { type: "header", label: "Attendance Controls", name: "h2", col: 12 },

      {
        name: "defaultPolicy",
        label: "Default Policy",
        type: "select",
        col: 2,
        value: form.defaultPolicy ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      {
        name: "rounding",
        label: "Rounding",
        type: "select",
        col: 3,
        value: form.rounding ?? "15 mins",
        options: [
          { label: "None", value: "None" },
          { label: "5 mins", value: "5 mins" },
          { label: "10 mins", value: "10 mins" },
          { label: "15 mins", value: "15 mins" },
          { label: "30 mins", value: "30 mins" },
        ],
      },
      {
        name: "overtimeEnabled",
        label: "Overtime",
        type: "select",
        col: 2,
        value: form.overtimeEnabled ?? "yes",
        options: [
          { label: "Enabled", value: "yes" },
          { label: "Disabled", value: "no" },
        ],
      },

      { type: "header", label: "Dates & Notes", name: "h3", col: 12 },

      {
        name: "effectiveFrom",
        label: "Effective From",
        type: "text",
        col: 3,
        value: form.effectiveFrom ?? "2025-01-01",
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "effectiveTo",
        label: "Effective To",
        type: "text",
        col: 3,
        value: form.effectiveTo ?? "",
        placeholder: "YYYY-MM-DD (optional)",
      },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        col: 12,
        value: form.notes ?? "",
        placeholder: "Internal notes (HR/Payroll).",
      },
    ];
  }, [form]);

  const shiftColumns: AddRowColumn[] = useMemo(
    () => [
      { key: "shiftCode", label: "Shift Code", type: "text", required: true, grid: "140px", placeholder: "GEN" },
      {
        key: "shiftName",
        label: "Shift Name",
        type: "text",
        required: true,
        grid: "minmax(200px,1fr)",
        placeholder: "General / Morning / Night",
      },
      { key: "inTime", label: "In Time", type: "timepicker", required: true, grid: "160px" },
      { key: "outTime", label: "Out Time", type: "timepicker", required: true, grid: "160px" },
      { key: "breakMins", label: "Break (mins)", type: "number", grid: "150px" },
    ],
    []
  );

  const ruleColumns: AddRowColumn[] = useMemo(
    () => [
      {
        key: "rule",
        label: "Rule",
        type: "select",
        required: true,
        grid: "minmax(240px,1fr)",
        options: [
          { label: "Grace In (mins)", value: "grace_in" },
          { label: "Grace Out (mins)", value: "grace_out" },
          { label: "Late Mark After (mins)", value: "late_mark_after" },
          { label: "Early Go After (mins)", value: "early_go_after" },
          { label: "Half Day After Late (mins)", value: "half_day_after" },
          { label: "Absent After Late (mins)", value: "absent_after" },
          { label: "Min Hours for Full Day", value: "min_hours_full_day" },
          { label: "Overtime Min Minutes", value: "ot_min_mins" },
        ],
      },
      { key: "value", label: "Value", type: "number", required: true, grid: "160px" },
      {
        key: "remarks",
        label: "Remarks",
        type: "text",
        grid: "minmax(260px,1fr)",
        placeholder: "Optional note",
      },
    ],
    []
  );

  const validateShiftRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.shiftCode || "").trim()) e.shiftCode = "Shift Code is required";
    if (!String(r.shiftName || "").trim()) e.shiftName = "Shift Name is required";
    if (!String(r.inTime || "").trim()) e.inTime = "In Time is required";
    if (!String(r.outTime || "").trim()) e.outTime = "Out Time is required";
    return e;
  };

  const validateRuleRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.rule || "").trim()) e.rule = "Rule is required";
    const v = Number(r.value);
    if (Number.isNaN(v)) e.value = "Value must be number";
    return e;
  };

  const submitForm = () => {
    const code = String(form.policyCode || "").trim();
    const name = String(form.policyName || "").trim();
    if (!code || !name) {
      toast.error("Policy Code and Policy Name are required.");
      return;
    }

    if (!shifts.length) {
      toast.error("Add at least 1 shift.");
      return;
    }

    const shiftsBad = shifts.some((s) => Object.keys(validateShiftRow(s)).length);
    if (shiftsBad) {
      toast.error("Fix shift rows (required fields).");
      return;
    }

    const rulesBad = rules.some((r) => Object.keys(validateRuleRow(r)).length);
    if (rulesBad) {
      toast.error("Fix rule rows (required fields).");
      return;
    }

    const payload = {
      ...form,
      shifts: shifts.map((s, i) => ({ sno: i + 1, ...s })),
      rules: rules.map((r, i) => ({ sno: i + 1, ...r })),
    };

    toast.success(action === "new" || action === "clone" ? "Policy saved." : "Policy updated.");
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
            title="Shifts"
            subtitle="Define shift timings used by this policy."
            columns={shiftColumns}
            rows={shifts}
            onChange={setShifts}
            createEmptyRow={() => ({
              shiftCode: "",
              shiftName: "",
              inTime: "",
              outTime: "",
              breakMins: 0,
            })}
            validateRow={validateShiftRow}
            maxRows={20}
            showSno
          />

          <AddRowTablePro
            title="Rules"
            subtitle="Configure grace, late/early, half-day/absent, and overtime thresholds."
            columns={ruleColumns}
            rows={rules}
            onChange={setRules}
            createEmptyRow={() => ({
              rule: "grace_in",
              value: 0,
              remarks: "",
            })}
            validateRow={validateRuleRow}
            maxRows={60}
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

(ShiftAttendancePolicyForm as any).formMeta = formMeta;
