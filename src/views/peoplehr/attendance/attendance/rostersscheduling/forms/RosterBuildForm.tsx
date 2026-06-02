"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { BUS, SITES, TEAMS, EMPLOYEES } from "./RosterPlannerGrid";

export const rosterBuildFormMeta = {
  title: "Build Roster",
  subtitle: "Select BU/site/period and generate roster for a team or employee (versioned).",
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

export default function RosterBuildForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("Build Roster", "Create roster for a team/employee for a date range.");
    else if (action === "clone") onTitleChange("Clone Roster", "Copy roster header and adjust period/target.");
    else onTitleChange(rosterBuildFormMeta.title, rosterBuildFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const base = row ? (row as any) : {};
    const targetType = action === "new" ? "Team" : String(base.targetType || "Team");

    setForm({
      businessUnit: base.businessUnit ?? "Operations",
      site: base.site ?? "Mundra",
      periodFrom: base.periodFrom ?? ymdToday(),
      periodTo: base.periodTo ?? ymdToday(),
      targetType,
      targetCode: base.targetCode ?? (targetType === "Team" ? "OPS-SEC" : "E1002"),
      template: base.template ?? "6D-1W (Sun Off)",
      publishNow: base.status === "published" ? true : false,
      notes: base.notes ?? "",
    });
  }, [row, action]);

  const targetType = String(form.targetType || "Team");
  const targetOptions = useMemo(() => {
    if (targetType === "Employee") {
      return EMPLOYEES.map((e) => ({ label: `${e.code} • ${e.name}`, value: e.code }));
    }
    return TEAMS.map((t) => ({ label: `${t.code} • ${t.name}`, value: t.code }));
  }, [targetType]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Roster Header", name: "h1", col: 12 },

      {
        name: "businessUnit",
        label: "Business Unit",
        type: "select",
        col: 3,
        value: form.businessUnit ?? "Operations",
        options: BUS.map((x) => ({ label: x, value: x })),
        required: true,
      },
      {
        name: "site",
        label: "Site",
        type: "select",
        col: 3,
        value: form.site ?? "Mundra",
        options: SITES.map((x) => ({ label: x, value: x })),
        required: true,
      },

      { type: "spacer", name: "sp1", col: 6 },

      {
        name: "periodFrom",
        label: "Period From",
        type: "date",
        col: 3,
        value: form.periodFrom ?? ymdToday(),
        required: true,
      },
      {
        name: "periodTo",
        label: "Period To",
        type: "date",
        col: 3,
        value: form.periodTo ?? ymdToday(),
        required: true,
      },

      { type: "spacer", name: "sp2", col: 6 },

      {
        name: "targetType",
        label: "Roster For",
        type: "radio",
        col: 4,
        value: form.targetType ?? "Team",
        options: [
          { label: "Team", value: "Team" },
          { label: "Employee", value: "Employee" },
        ],
      },
      {
        name: "targetCode",
        label: targetType === "Employee" ? "Employee" : "Team",
        type: "select",
        col: 8,
        value: form.targetCode ?? "",
        options: targetOptions,
        required: true,
      },

      {
        name: "template",
        label: "Week-off Template",
        type: "select",
        col: 6,
        value: form.template ?? "6D-1W (Sun Off)",
        options: [
          { label: "6D-1W (Sun Off)", value: "6D-1W (Sun Off)" },
          { label: "5D-2W (Sat/Sun)", value: "5D-2W (Sat/Sun)" },
          { label: "4D-2W-4D (Rotation)", value: "4D-2W-4D (Rotation)" },
        ],
      },
      {
        name: "publishNow",
        label: "Publish immediately",
        type: "checkbox",
        col: 3,
        value: form.publishNow ?? false,
      },

      { type: "spacer", name: "sp3", col: 3 },

      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        col: 12,
        value: form.notes ?? "",
        placeholder: "Any special instructions…",
      },
    ];
  }, [form, targetOptions, targetType]);

  const submit = () => {
    toast.success(action === "edit" ? "Roster updated (dummy)." : "Roster generated (dummy).");
    onClose?.();
  };

  const preview = useMemo(() => {
    const bu = String(form.businessUnit || "—");
    const site = String(form.site || "—");
    const pf = String(form.periodFrom || "—");
    const pt = String(form.periodTo || "—");
    const tgt = String(form.targetCode || "—");
    const tpl = String(form.template || "—");
    const pub = !!form.publishNow;

    return { bu, site, pf, pt, tgt, tpl, pub };
  }, [form]);

  return (
    <div className="w-full h-full bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm layout={12} fields={fields} onChange={(name, value) => setForm((p) => ({ ...p, [name]: value }))} />

          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <div className="text-[13px] font-semibold">Preview</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              {preview.bu} • {preview.site} • {preview.pf} → {preview.pt}
              <span className="mx-2">•</span>
              Target: <span className="text-foreground font-medium">{preview.tgt}</span>
              <span className="mx-2">•</span>
              Template: <span className="text-foreground font-medium">{preview.tpl}</span>
              <span className="mx-2">•</span>
              {preview.pub ? <span className="text-foreground font-medium">Publish: Yes</span> : "Publish: No"}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t">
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

(RosterBuildForm as any).formMeta = rosterBuildFormMeta;
