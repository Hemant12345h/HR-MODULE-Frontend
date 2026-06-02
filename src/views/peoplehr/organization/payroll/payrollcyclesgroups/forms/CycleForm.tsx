"use client";

import { useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const cycleFormMeta = {
  title: "Payroll Cycle",
  subtitle: "Define period and applicable payroll groups.",
};

export default function CycleForm({
  row,
  action,
  onClose,
  onTitleChange,
}: {
  row?: any | null;
  action?: string | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
}) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  const fields: DynamicField[] = [
    {
      type: "header",
      label: "Cycle Details",
      name: "cycleHeader",
      col: 12,
    },

    {
      name: "cycleName",
      label: "Cycle Name",
      type: "text",
      placeholder: "JAN-2025",
      col: 3,
      value: form.cycleName ?? "",
    },

    {
      name: "startDate",
      label: "Start Date",
      type: "date",
      col: 3,
      value: form.startDate ?? "",
    },

    {
      name: "endDate",
      label: "End Date",
      type: "date",
      col: 3,
      value: form.endDate ?? "",
    },

    {
      name: "cutoffDate",
      label: "Attendance Cut-off Date",
      type: "date",
      col: 3,
      value: form.cutoffDate ?? "",
    },

    {
      type: "header",
      label: "Applicability",
      name: "applicableHeader",
      col: 12,
    },

    {
      name: "businessUnits",
      label: "Business Units",
      type: "multiselect",
      col: 6,
      value: form.businessUnits ?? [],
      options: [
        { label: "India BU", value: "in" },
        { label: "UAE BU", value: "ae" },
        { label: "Europe BU", value: "eu" },
      ],
    },

    {
      name: "defaultGroup",
      label: "Default Payroll Group",
      type: "select",
      col: 6,
      value: form.defaultGroup ?? "",
      options: [
        { label: "Staff Group", value: "g1" },
        { label: "Worker Group", value: "g2" },
        { label: "Manager Group", value: "g3" },
      ],
    },

    // Flags
    {
      name: "allowMidCycleChanges",
      label: "Allow Mid-Cycle Group Change?",
      type: "checkbox",
      col: 4,
      value: form.allowMidCycleChanges ?? false,
    },

    {
      name: "autoIncludeNewJoinees",
      label: "Auto-Include New Joinees?",
      type: "checkbox",
      col: 4,
      value: form.autoIncludeNewJoinees ?? true,
    },

    {
      name: "remarks",
      label: "Remarks",
      type: "textarea",
      col: 12,
      placeholder: "Any notes or instructions for this cycle",
      value: form.remarks ?? "",
    },
  ];

  const submitForm = () => {
    alert("Payroll Cycle Saved");
  };

  return (
    <div className="w-full h-full flex flex-col p-4 md:p-6 bg-[hsl(var(--background))]">

      <Card className="p-6 border">
        <DynamicForm
          layout={12}
          fields={fields}
          onChange={(name, value) =>
            setForm((prev) => ({ ...prev, [name]: value }))
          }
        />

        <div className="flex justify-end mt-6 gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submitForm}>Save Cycle</Button>
        </div>
      </Card>

    </div>
  );
}

(CycleForm as any).formMeta = cycleFormMeta;
