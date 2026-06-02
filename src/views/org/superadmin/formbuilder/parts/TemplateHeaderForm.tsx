// src/views/org/superadmin/formbuilder/parts/TemplateHeaderForm.tsx
"use client";

import React, { useMemo } from "react";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField } from "@/compos/DynamicForms/inputs/types";

import type { LookupBundle, TemplateUpsert } from "../formbuilder.types";

export default function TemplateHeaderForm({
  value,
  onChange,
  lookups,
}: {
  value: TemplateUpsert | null;
  onChange: React.Dispatch<React.SetStateAction<TemplateUpsert | null>>;
  lookups: LookupBundle | null;
}) {
  const fields: DynamicField[] = useMemo(() => {
    const statusOpts = (lookups?.record_statuses || []).map((x) => ({ label: x.label, value: x.key }));
    return [
      { name: "hdr", type: "header", label: "Form Header", headerLevel: "h3" },

      { name: "module_key", type: "text", label: "Module Key", col: 3, value: value?.module_key || "", required: true },
      { name: "form_key", type: "text", label: "Form Key", col: 3, value: value?.form_key || "", required: true },

      {
        name: "layout_cols",
        type: "select",
        label: "Layout",
        col: 3,
        value: String(value?.layout_cols ?? 12),
        required: true,
        options: [
          { label: "12 Columns", value: "12" },
          { label: "8 Columns", value: "8" },
          { label: "6 Columns", value: "6" },
        ],
      },

      { name: "title", type: "text", label: "Title", col: 6, value: value?.title || "" },
      { name: "description", type: "textarea", label: "Description", col: 6, value: value?.description || "" },

      {
        name: "status_key",
        type: "select",
        label: "Status",
        col: 3,
        value: value?.status_key || "active",
        options: statusOpts.length ? statusOpts : [{ label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }],
      },

      { name: "version_no", type: "number", label: "Version", col: 3, value: value?.version_no ?? 1 },

      { name: "primary_table", type: "text", label: "Primary Table", col: 3, value: value?.primary_table || "", placeholder: "e.g. inv.items" },
      { name: "primary_entity", type: "text", label: "Primary Entity", col: 3, value: value?.primary_entity || "", placeholder: "e.g. item_master" },

      { name: "div1", type: "divider", col: 12 } as any,
    ] as any;
  }, [value, lookups]);

  if (!value) {
    return <div className="text-sm text-muted-foreground">Select a form or click “New Form”.</div>;
  }

  const onFieldChange = (name: string, v: any) => {
    onChange((p) => {
      if (!p) return p;
      if (name === "layout_cols") return { ...p, layout_cols: (Number(v) as any) };
      if (name === "version_no") return { ...p, version_no: Number(v || 1) };
      return { ...p, [name]: v };
    });
  };

  return (
    <div className="p-2">
      <DynamicForm layout={12} fields={fields} onChange={onFieldChange} />
    </div>
  );
}
