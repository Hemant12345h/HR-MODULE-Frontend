// peoplehr/organization/leaveattendance/holidaycalendars/HolidayCalendarForm.tsx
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
  title: "Holiday Calendar",
  subtitle:
    "Define calendar header and mapping rules. Maintain holiday dates list for payroll and attendance.",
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

export default function HolidayCalendarForm({
  row,
  action,
  onClose,
  onTitleChange,
}: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  // ✅ holiday rows (date list)
  const [holidays, setHolidays] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new")
      onTitleChange("New Holiday Calendar", "Create a new holiday calendar for a year/location.");
    else if (action === "clone")
      onTitleChange("Clone Holiday Calendar", "Create a new calendar by copying an existing one.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.calendarCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      calendarCode:
        action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.calendarCode as FieldValue) ?? "",
      calendarName: (row?.calendarName as FieldValue) ?? "",
      location: (row?.location as FieldValue) ?? "India",
      year: (row?.year as FieldValue) ?? 2025,

      weekendPolicy: (row?.weekendPolicy as FieldValue) ?? "Sat/Sun",
      isDefault: (row?.isDefault as FieldValue) ?? "no",

      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",
      effectiveTo: (row?.effectiveTo as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    // ✅ prefill holiday rows (if you have row.holidays from backend later)
    const rowHolidays = (row as any)?.holidays as any[] | undefined;
    if (Array.isArray(rowHolidays) && rowHolidays.length) {
      setHolidays(
        rowHolidays.map((h, i) => ({
          _id: h?._id || `${uid()}_${i}`,
          date: h?.date || "",
          holidayName: h?.holidayName || h?.name || "",
          type: h?.type || "public",
          remarks: h?.remarks || "",
        }))
      );
    } else {
      // default: start with 1 empty row for new/clone
      setHolidays([{ _id: uid(), date: "", holidayName: "", type: "public", remarks: "" }]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Calendar Header", name: "h1", col: 12 },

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
        name: "calendarCode",
        label: "Calendar Code",
        type: "text",
        col: 2,
        value: form.calendarCode ?? "",
        placeholder: "IND-25, UAE-25…",
        required: true,
      },
      {
        name: "calendarName",
        label: "Calendar Name",
        type: "text",
        col: 5,
        value: form.calendarName ?? "",
        placeholder: "India – 2025",
        required: true,
      },

      { type: "header", label: "Location & Weekend", name: "h2", col: 12 },

      {
        name: "location",
        label: "Location / Country",
        type: "select",
        col: 3,
        value: form.location ?? "India",
        options: [
          { label: "India", value: "India" },
          { label: "UAE", value: "UAE" },
          { label: "Qatar", value: "Qatar" },
          { label: "Singapore", value: "Singapore" },
          { label: "Other", value: "Other" },
        ],
      },
      {
        name: "year",
        label: "Year",
        type: "number",
        col: 2,
        value: form.year ?? 2025,
        placeholder: "2025",
      },
      {
        name: "weekendPolicy",
        label: "Weekend Policy",
        type: "select",
        col: 3,
        value: form.weekendPolicy ?? "Sat/Sun",
        options: [
          { label: "Sat/Sun", value: "Sat/Sun" },
          { label: "Fri/Sat", value: "Fri/Sat" },
          { label: "Sun only", value: "Sun only" },
          { label: "Custom", value: "Custom" },
        ],
      },
      {
        name: "isDefault",
        label: "Default Calendar",
        type: "select",
        col: 2,
        value: form.isDefault ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },

      { type: "header", label: "Dates & Notes", name: "h3", col: 12 },

      {
        name: "effectiveFrom",
        label: "Effective From",
        type: "date",
        col: 3,
        value: form.effectiveFrom ?? "2025-01-01",
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "effectiveTo",
        label: "Effective To",
        type: "date",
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
        placeholder: "Internal notes (audit / payroll).",
      },
    ];
  }, [form]);

  const holidayColumns: AddRowColumn[] = useMemo(
    () => [
      { key: "date", label: "Date", type: "date", required: true, grid: "170px" },
      {
        key: "holidayName",
        label: "Holiday Name",
        type: "text",
        required: true,
        grid: "minmax(240px,1fr)",
        placeholder: "e.g. Republic Day",
      },
      {
        key: "type",
        label: "Type",
        type: "select",
        required: true,
        grid: "180px",
        options: [
          { label: "Public Holiday", value: "public" },
          { label: "Restricted Holiday", value: "restricted" },
          { label: "Company Holiday", value: "company" },
        ],
      },
      {
        key: "remarks",
        label: "Remarks",
        type: "text",
        grid: "minmax(260px,1fr)",
        placeholder: "Optional notes",
      },
    ],
    []
  );

  const validateHolidayRow = (r: AddRowRecord) => {
    const errs: Record<string, string> = {};
    const d = String(r.date || "").trim();
    const n = String(r.holidayName || "").trim();

    if (!d) errs.date = "Date is required";
    if (!n) errs.holidayName = "Holiday Name is required";

    // simple date format guard (your DateInput may return proper format already)
    if (d && d.length < 8) errs.date = "Enter a valid date";

    return errs;
  };

  const submitForm = () => {
    const code = String(form.calendarCode || "").trim();
    const name = String(form.calendarName || "").trim();
    if (!code || !name) {
      toast.error("Calendar Code and Calendar Name are required.");
      return;
    }

    // validate holidays (basic)
    const bad = holidays.some((h) => {
      const e = validateHolidayRow(h);
      return Object.keys(e).length > 0;
    });
    if (!holidays.length || bad) {
      toast.error("Please add valid holiday rows (Date + Holiday Name).");
      return;
    }

    const payload = {
      ...form,
      holidays: holidays.map((h, i) => ({
        sno: i + 1,
        date: h.date,
        holidayName: h.holidayName,
        type: h.type,
        remarks: h.remarks,
      })),
    };

    toast.success(action === "new" || action === "clone" ? "Calendar saved." : "Calendar updated.");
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

          {/* ✅ Holiday rows */}
          <AddRowTablePro
            title="Holiday Dates"
            subtitle="Add all holidays for this calendar. These rows drive attendance rules and payroll."
            columns={holidayColumns}
            rows={holidays}
            onChange={setHolidays}
            createEmptyRow={() => ({
              date: "",
              holidayName: "",
              type: "public",
              remarks: "",
            })}
            validateRow={validateHolidayRow}
            maxRows={366}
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

(HolidayCalendarForm as any).formMeta = formMeta;
