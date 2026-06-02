// src/views/org/superadmin/formbuilder/parts/FieldEditorDialog.tsx
"use client";

import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField } from "@/compos/DynamicForms/inputs/types";

import type { FieldUpsert, LookupBundle } from "../formbuilder.types";

export default function FieldEditorDialog({
  open,
  onOpenChange,
  value,
  onSave,
  lookups,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  value: FieldUpsert | null;
  onSave: (v: FieldUpsert) => void;
  lookups: LookupBundle | null;
}) {
  const [draft, setDraft] = useState<FieldUpsert | null>(value);

  // keep draft in sync on open/value change
  React.useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const typeOpts = (lookups?.field_types || [])
    .filter((x) => x.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((x) => ({ label: x.label, value: x.key }));

  const dtOpts = (lookups?.value_datatypes || [])
    .filter((x) => x.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((x) => ({ label: x.label, value: x.key }));

  const ddStatusOpts = (lookups?.dropdown_statuses || []).map((x) => ({ label: x.label, value: x.key }));
  const ddModeOpts = (lookups?.dropdown_modes || []).map((x) => ({ label: x.label, value: x.key }));
  const statusOpts = (lookups?.record_statuses || []).map((x) => ({ label: x.label, value: x.key }));
  const headerOpts = (lookups?.header_levels || []).map((x) => ({ label: x.label, value: x.key }));
  const noteOpts = (lookups?.note_variants || []).map((x) => ({ label: x.label, value: x.key }));

  const isSelect = (draft?.type_key || "") === "select" || (draft?.type_key || "") === "multiselect" || (draft?.type_key || "") === "combo";
  const isHeader = (draft?.type_key || "") === "header";
  const isNote = (draft?.type_key || "") === "note";
  const isSpacer = (draft?.type_key || "") === "spacer";
  const isNumber = (draft?.type_key || "") === "number";
  const isFile = (draft?.type_key || "") === "file";

  const fields: DynamicField[] = useMemo(() => {
    if (!draft) return [];

    const base: DynamicField[] = [
      { name: "name", type: "text", label: "Name (key)", col: 4, value: draft.name, required: true, help: true, helpText: "Must match frontend field name + backend mapping key." },
      { name: "label", type: "text", label: "Label", col: 4, value: draft.label ?? "" },
      { name: "type_key", type: "select", label: "Field Type", col: 4, value: draft.type_key, required: true, options: typeOpts },

      { name: "value_datatype", type: "select", label: "Value Datatype", col: 3, value: draft.value_datatype, required: true, options: dtOpts },
      { name: "col", type: "number", label: "Col Span", col: 3, value: Number(draft.col ?? 12), min: 1, max: 12 },
      { name: "sort_order", type: "number", label: "Sort Order", col: 3, value: Number(draft.sort_order ?? 100) },
      { name: "status_key", type: "select", label: "Status", col: 3, value: draft.status_key, options: statusOpts.length ? statusOpts : [{ label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }] },

      { name: "placeholder", type: "text", label: "Placeholder", col: 6, value: draft.placeholder ?? "" },
      { name: "helper_right", type: "text", label: "Helper Right", col: 6, value: draft.helper_right ?? "" },

      { name: "required", type: "toggle", label: "Required", col: 3, value: !!draft.required as any },
      { name: "readonly", type: "toggle", label: "Readonly", col: 3, value: !!draft.readonly as any },
      { name: "help", type: "toggle", label: "Help Icon", col: 3, value: !!draft.help as any },
      { name: "help_text", type: "text", label: "Help Text", col: 3, value: draft.help_text ?? "" },

      { name: "maphdr", type: "header", label: "Backend Mapping", headerLevel: "h4" } as any,
      { name: "target_table", type: "text", label: "Target Table", col: 4, value: draft.target_table ?? "" },
      { name: "target_column", type: "text", label: "Target Column", col: 4, value: draft.target_column ?? "" },
      { name: "save_group", type: "text", label: "Save Group", col: 4, value: draft.save_group ?? "" },

      { name: "div", type: "divider" } as any,
    ];

    if (isSelect) {
      base.push(
        { name: "dropdown_key", type: "text", label: "Dropdown Key", col: 4, value: draft.dropdown_key ?? "", help: true, helpText: "Master key used by /org/dropdowns?keys=..." },
        { name: "dropdown_status", type: "select", label: "Dropdown Status", col: 4, value: draft.dropdown_status ?? "active", options: ddStatusOpts },
        { name: "dropdown_mode", type: "select", label: "Dropdown Mode", col: 4, value: draft.dropdown_mode ?? "label", options: ddModeOpts },

        {
          name: "options_json",
          type: "textarea",
          label: "Options JSON (optional override)",
          col: 12,
          value: draft.options_json ? JSON.stringify(draft.options_json, null, 2) : "",
          placeholder: `Example:\n[{"label":"Active","value":"active"}]`,
          help: true,
          helpText: "If provided, dropdown_key is ignored. Must be array of {label,value}.",
        } as any,
      );
    }

    if (isHeader) {
      base.push({ name: "header_level", type: "select", label: "Header Level", col: 4, value: draft.header_level ?? "h3", options: headerOpts } as any);
    }
    if (isNote) {
      base.push({ name: "note_variant", type: "select", label: "Note Variant", col: 4, value: draft.note_variant ?? "info", options: noteOpts } as any);
    }
    if (isSpacer) {
      base.push({ name: "height", type: "number", label: "Spacer Height", col: 4, value: Number(draft.height ?? 16) } as any);
    }
    if (isNumber) {
      base.push(
        { name: "min", type: "number", label: "Min", col: 4, value: draft.min ?? null } as any,
        { name: "max", type: "number", label: "Max", col: 4, value: draft.max ?? null } as any,
        { name: "step", type: "number", label: "Step", col: 4, value: draft.step ?? null } as any,
      );
    }
    if (isFile) {
      base.push({ name: "accept", type: "text", label: "Accept", col: 6, value: draft.accept ?? "", placeholder: "e.g. image/*,.pdf" } as any);
    }

    return base;
  }, [
    draft,
    isSelect,
    isHeader,
    isNote,
    isSpacer,
    isNumber,
    isFile,
    typeOpts,
    dtOpts,
    ddStatusOpts,
    ddModeOpts,
    statusOpts,
    headerOpts,
    noteOpts,
  ]);

  const onFieldChange = (name: string, v: any) => {
    setDraft((p) => {
      if (!p) return p;

      if (name === "col") return { ...p, col: Number(v || 12) };
      if (name === "sort_order") return { ...p, sort_order: Number(v || 100) };
      if (name === "required" || name === "readonly" || name === "help") return { ...p, [name]: !!v };

      if (name === "options_json") {
        const txt = String(v || "").trim();
        if (!txt) return { ...p, options_json: null };
        try {
          const parsed = JSON.parse(txt);
          return { ...p, options_json: parsed };
        } catch {
          // keep text in UI, but don't break state; store raw in extra_props
          return { ...p, extra_props: { ...(p.extra_props || {}), options_json_raw: txt } };
        }
      }

      return { ...p, [name]: v };
    });
  };

  const onSubmit = () => {
    if (!draft) return;
    if (!draft.name.trim()) return toast.error("Name is required");
    if (!draft.type_key.trim()) return toast.error("Type is required");

    // select validation
    if (["select", "multiselect", "combo"].includes(draft.type_key)) {
      const hasOpts = Array.isArray(draft.options_json) && draft.options_json.length > 0;
      const hasDD = !!String(draft.dropdown_key || "").trim();
      if (!hasOpts && !hasDD) return toast.error("Select needs dropdown_key or options_json");
    }

    onSave(draft);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[980px]">
        <DialogHeader>
          <DialogTitle>Field Editor</DialogTitle>
        </DialogHeader>

        {!draft ? (
          <div className="text-sm text-muted-foreground">No field selected.</div>
        ) : (
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 border rounded p-2 max-h-[70vh] overflow-auto">
              <DynamicForm layout={12} fields={fields} onChange={onFieldChange} />
            </div>

            <div className="col-span-12 flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={onSubmit}>Apply</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
