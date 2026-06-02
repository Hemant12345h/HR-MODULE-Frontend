// src/views/org/superadmin/formbuilder/formbuilder.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { toast } from "react-toastify";
import { Plus, Save, RefreshCcw, Settings2, Eye, Trash2 } from "lucide-react";
import ButtonGroup, { type ActionBtn } from "@/compos/other/ButtonGroup"; // adjust path

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import SimpleTabs from "@/compos/other/SimpleTabs";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField } from "@/compos/DynamicForms/inputs/types";

import {
  apiErr,
  createTemplate,
  deleteTemplate,
  fetchLookups,
  fetchTemplateFields,
  listTemplates,
  saveField,
  saveTemplate,
} from "./formbuilder.api";
import type {
  LookupBundle,
  TemplateRow,
  TemplateUpsert,
  FieldRow,
  FieldUpsert,
} from "./formbuilder.types";
import TemplatePicker from "./parts/TemplatePicker";
import TemplateHeaderForm from "./parts/TemplateHeaderForm";
import FieldsTable from "./parts/FieldsTable";
import FieldEditorDialog from "./parts/FieldEditorDialog";
import LookupManagerDialog from "./parts/LookupManagerDialog";
import PreviewDrawer from "./parts/PreviewDrawer";

export const formMeta = {
  title: "Form Builder",
  subtitle: "Build UI forms from DB schema definitions.",
};

const NEW_UUID = () => crypto.randomUUID();

type LayoutCols = 6 | 8 | 12;
const toLayoutCols = (n: any): LayoutCols =>
  n === 6 || n === 8 || n === 12 ? n : 12;

const normalizeFieldUpsert = (
  f: Partial<FieldUpsert>,
  fallbackTenant = "",
): FieldUpsert => {
  return {
    // required core
    field_uuid: String(f.field_uuid || NEW_UUID()),
    form_uuid: String(f.form_uuid || ""),
    name: String(f.name || ""),
    type_key: String(f.type_key || "text"),
    value_datatype: String(f.value_datatype || "string"),
    col: (f.col ?? 12) as number | null,
    sort_order: (f.sort_order ?? 0) as number | null,
    status_key: String(f.status_key || "active"),

    // optional rest (keep your existing shape)
    label: f.label ?? "",
    placeholder: f.placeholder ?? "",
    required: !!f.required,
    readonly: !!f.readonly,
    help: !!f.help,
    help_text: f.help_text ?? "",
    dropdown_key: f.dropdown_key ?? "",
    dropdown_status: (f.dropdown_status ?? "active") as any,
    dropdown_mode: (f.dropdown_mode ?? "label") as any,
    options_json: (f.options_json ?? null) as any,

    header_level: (f.header_level ?? null) as any,
    note_variant: (f.note_variant ?? null) as any,
    height: (f.height ?? null) as any,

    target_table: f.target_table ?? "",
    target_column: f.target_column ?? "",
    target_path: f.target_path ?? "",
    save_group: f.save_group ?? "",

    min: (f.min ?? null) as any,
    max: (f.max ?? null) as any,
    step: (f.step ?? null) as any,
    accept: f.accept ?? "",
    gap: (f.gap ?? null) as any,
    from_year: (f.from_year ?? null) as any,
    to_year: (f.to_year ?? null) as any,
    helper_right: f.helper_right ?? "",
    extra_props: (f.extra_props ?? {}) as any,
  };
};

export default function FormBuilderPage() {
  const [loading, setLoading] = useState(false);

  const [lookups, setLookups] = useState<LookupBundle | null>(null);

  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<TemplateRow | null>(
    null,
  );

  const [tplDraft, setTplDraft] = useState<TemplateUpsert | null>(null);

  const [fields, setFields] = useState<FieldRow[]>([]);
  const [fieldEditOpen, setFieldEditOpen] = useState(false);
  const [editingField, setEditingField] = useState<FieldUpsert | null>(null);

  const [lookupsOpen, setLookupsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // ---------------- init lookups + templates ----------------
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [lk, tpls] = await Promise.all([fetchLookups(), listTemplates()]);
        setLookups(lk);
        setTemplates(tpls);
      } catch (e: any) {
        toast.error(apiErr(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ---------------- select template ----------------
  const loadTemplate = async (t: TemplateRow | null) => {
    setActiveTemplate(t);
    if (!t) {
      setTplDraft(null);
      setFields([]);
      return;
    }
    setLoading(true);
    try {
      setTplDraft({
        form_uuid: t.form_uuid,
        module_key: t.module_key,
        form_key: t.form_key,
        title: t.title ?? "",
        description: t.description ?? "",
        layout_cols: toLayoutCols(t.layout_cols),
        status_key: t.status_key ?? "active",
        version_no: t.version_no ?? 1,
        primary_table: t.primary_table ?? "",
        primary_entity: t.primary_entity ?? "",
      });

      const fs = await fetchTemplateFields(t.form_uuid);
      setFields(fs);
    } catch (e: any) {
      toast.error(apiErr(e));
    } finally {
      setLoading(false);
    }
  };

  // ---------------- create new template ----------------
  const onNewTemplate = () => {
    const uuid = NEW_UUID();
    const draft: TemplateUpsert = {
      form_uuid: uuid,
      module_key: "",
      form_key: "",
      title: "",
      description: "",
      layout_cols: 12,
      status_key: "active",
      version_no: 1,
      primary_table: "",
      primary_entity: "",
    };
    setActiveTemplate(null);
    setTplDraft(draft);
    setFields([]);
    setActiveTabIndex(0);
  };

  // ---------------- save template + fields ----------------
  const onSaveAll = async () => {
    if (!tplDraft) return;

    if (!tplDraft.module_key?.trim())
      return toast.error("Module Key is required");
    if (!tplDraft.form_key?.trim()) return toast.error("Form Key is required");

    setLoading(true);
    try {
      const exists = templates.some((x) => x.form_uuid === tplDraft.form_uuid);
      if (!exists) await createTemplate(tplDraft);
      else await saveTemplate(tplDraft.form_uuid, tplDraft);

      for (const f of fields) {
        const up = normalizeFieldUpsert(
          {
            ...(f as any),
            form_uuid: tplDraft.form_uuid
          },
        );
        await saveField(up);
      }

      toast.success("Saved");
      const tpls = await listTemplates();
      setTemplates(tpls);

      const saved =
        tpls.find((x) => x.form_uuid === tplDraft.form_uuid) || null;
      await loadTemplate(saved);
    } catch (e: any) {
      toast.error(apiErr(e));
    } finally {
      setLoading(false);
    }
  };

  const onDeleteTemplate = async () => {
    const uuid = tplDraft?.form_uuid || activeTemplate?.form_uuid;
    if (!uuid) return;

    setLoading(true);
    try {
      await deleteTemplate(uuid);
      toast.success("Deleted");
      const tpls = await listTemplates();
      setTemplates(tpls);
      setActiveTemplate(null);
      setTplDraft(null);
      setFields([]);
      setActiveTabIndex(0);
    } catch (e: any) {
      toast.error(apiErr(e));
    } finally {
      setLoading(false);
    }
  };

  // ---------------- fields helpers ----------------
  const onAddField = () => {
    if (!tplDraft?.form_uuid)
      return toast.error("Create/Select a template first");

    const f = normalizeFieldUpsert(
      {
        field_uuid: NEW_UUID(),
        form_uuid: tplDraft.form_uuid,
        name: "",
        label: "",
        type_key: "text",
        value_datatype: "string",
        placeholder: "",
        required: false,
        readonly: false,
        help: false,
        help_text: "",
        col: 3,
        sort_order:
          (fields.length
            ? Math.max(...fields.map((x) => x.sort_order || 0))
            : 0) + 10,
        status_key: "active",

        dropdown_key: "",
        dropdown_status: "active",
        dropdown_mode: "label",
        options_json: null,

        header_level: null,
        note_variant: null,
        height: null,

        target_table: "",
        target_column: "",
        target_path: "",
        save_group: "",

        min: null,
        max: null,
        step: null,
        accept: "",
        gap: null,
        from_year: null,
        to_year: null,
        helper_right: "",
        extra_props: {},
      },
    );

    setEditingField(f);
    setFieldEditOpen(true);
  };

  const onEditField = (row: FieldRow) => {
    const form_uuid = tplDraft?.form_uuid || activeTemplate?.form_uuid || "";
    const up = normalizeFieldUpsert(
      {
        ...(row as any),
        form_uuid,
      },
    );
    setEditingField(up);
    setFieldEditOpen(true);
  };

  const onUpsertFieldLocal = (up: FieldUpsert) => {
    setFields((prev) => {
      const idx = prev.findIndex((x) => x.field_uuid === up.field_uuid);
      if (idx >= 0) {
        const cp = [...prev];
        cp[idx] = { ...(cp[idx] as any), ...(up as any) };
        return cp;
      }
      return [...prev, up as any];
    });
  };

  const onRemoveFieldLocal = (field_uuid: string) => {
    setFields((p) => p.filter((x) => x.field_uuid !== field_uuid));
  };

  // ---------------- preview build ----------------
  const previewFields: DynamicField[] = useMemo(() => {
    if (!tplDraft) return [];
    const fs = [...fields]
      .filter((x) => (x.status_key || "active") === "active")
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

    return fs.map((f) => {
      const base: any = {
        name: f.name || f.field_uuid,
        label: f.label || "",
        type: f.type_key as any,
        placeholder: f.placeholder || undefined,
        required: !!f.required,
        readonly: !!f.readonly,
        help: !!f.help,
        helpText: f.help_text || undefined,
        col: Number(f.col ?? 12),
        helperRight: (f as any).helper_right || undefined,
      };

      if (f.type_key === "spacer") base.height = (f as any).height ?? 16;
      if (f.type_key === "header")
        base.headerLevel = ((f as any).header_level || "h3") as any;
      if (f.type_key === "note")
        base.noteVariant = ((f as any).note_variant || "info") as any;

      if (["select", "multiselect", "combo"].includes(f.type_key as any)) {
        if (
          Array.isArray((f as any).options_json) &&
          (f as any).options_json.length
        ) {
          base.options = (f as any).options_json as any;
        } else if ((f as any).dropdown_key) {
          base.dropdownKey = (f as any).dropdown_key;
          base.dropdownStatus = ((f as any).dropdown_status || "active") as any;
          base.dropdownMode = ((f as any).dropdown_mode || "label") as any;
          base.placeholder = base.placeholder ?? "Select...";
        }
      }

      if (f.type_key === "number") {
        const min = (f as any).min;
        const max = (f as any).max;
        const step = (f as any).step;
        if (min !== null && min !== undefined) base.min = Number(min);
        if (max !== null && max !== undefined) base.max = Number(max);
        if (step !== null && step !== undefined) base.step = Number(step);
      }

      if (f.type_key === "file" && (f as any).accept)
        base.accept = (f as any).accept;

      return base as DynamicField;
    });
  }, [fields, tplDraft]);

  const layoutCols: LayoutCols = toLayoutCols(tplDraft?.layout_cols);

  const designerContent = (
    <div className="min-h-0 flex-1 p-2 flex flex-col gap-3">
      <TemplateHeaderForm
        lookups={lookups}
        value={tplDraft}
        onChange={setTplDraft}
      />

      <div className="flex items-center justify-between">
        <div className="font-semibold">Fields</div>
        <Button variant="outline" onClick={onAddField} disabled={!tplDraft}>
          <Plus className="w-4 h-4 mr-2" /> Add Field
        </Button>
      </div>

      <FieldsTable
        lookups={lookups}
        rows={fields}
        onEdit={onEditField}
        onRemove={onRemoveFieldLocal}
        onChangeRows={setFields}
        disabled={!tplDraft}
      />
    </div>
  );

  const previewContent = (
    <div className="p-4">
      {tplDraft ? (
        <DynamicForm layout={layoutCols as any} fields={previewFields} />
      ) : null}
    </div>
  );

  const tabs = useMemo(
    () => [
      {
        key: "designer",
        title: "Designer",
        content: designerContent,
        showDot: false,
      },
      {
        key: "preview",
        title: "Preview",
        content: previewContent,
        showDot: false,
        disabled: !tplDraft,
      },
    ],
    [designerContent, previewContent, tplDraft],
  );

  const { theme } = useAppTheme();

  const headerBtns: ActionBtn[] = [
    { key: "lookups", label: "Lookups", icon: Settings2 },
    { key: "preview", label: "Quick Preview", icon: Eye },
    { key: "refresh", label: "Refresh", icon: RefreshCcw },
    { key: "new", label: "New Form", icon: Plus },
    { key: "save", label: "Save", icon: Save },
    { key: "delete", label: "Delete", icon: Trash2 },
  ];

  return (
    <div
      className="w-full overflow-hidden border bg-[hsl(var(--background))] h-full min-h-0 flex flex-col gap-3"
      data-theme={theme}
    >
      <div className="flex px-2 items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold">{formMeta.title}</div>
          <div className="text-xs text-muted-foreground">
            {formMeta.subtitle}
          </div>
        </div>

        <div className="flex items-center pt-1 gap-2">
          <ButtonGroup
            buttons={headerBtns}
            activeKey={"__none__"} // no “active” needed for header actions
            onAction={async (k) => {
              if (k === "lookups") return setLookupsOpen(true);
              if (k === "preview") return setPreviewOpen(true);
              if (k === "refresh") {
                setLoading(true);
                try {
                  const tpls = await listTemplates();
                  setTemplates(tpls);
                  toast.success("Refreshed");
                } catch (e: any) {
                  toast.error(apiErr(e));
                } finally {
                  setLoading(false);
                }
                return;
              }
              if (k === "new") return onNewTemplate();
              if (k === "save") return onSaveAll();
              if (k === "delete") return onDeleteTemplate();
            }}
            className={cn(
              "gap-2",
              "[&>button]:rounded-none [&>button]:shadow-none [&>button]:border-0",
              "[&>button]:px-3 [&>button]:py-2",
              "[&>button]:bg-transparent [&>button]:border [&>button]:border-border",
              "[&>button[data-key='delete']]:border-destructive [&>button[data-key='delete']]:text-destructive",
            )}
          />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-2 min-h-0 flex-1">
        {/* LEFT: templates */}
        <Card className="col-span-12 md:col-span-3 p-0 min-h-0 rounded-none">
          <TemplatePicker
            loading={loading}
            templates={templates}
            activeUuid={activeTemplate?.form_uuid || tplDraft?.form_uuid || ""}
            onSelect={loadTemplate}
          />
        </Card>

        {/* RIGHT: editor */}
        <Card className="col-span-12 md:col-span-9 min-h-0 flex flex-col rounded-none">
          <SimpleTabs
            tabs={tabs as any}
            activeIndex={activeTabIndex}
            onTabChange={(idx) => setActiveTabIndex(idx)}
          />
        </Card>
      </div>

      {/* Field editor */}
      <FieldEditorDialog
        open={fieldEditOpen}
        onOpenChange={setFieldEditOpen}
        lookups={lookups}
        value={editingField}
        onSave={(v) => {
          onUpsertFieldLocal(v);
          setFieldEditOpen(false);
        }}
      />

      {/* Lookups manager */}
      <LookupManagerDialog
        open={lookupsOpen}
        onOpenChange={setLookupsOpen}
        onUpdated={async () => {
          try {
            const lk = await fetchLookups();
            setLookups(lk);
            toast.success("Lookups updated");
          } catch (e: any) {
            toast.error(apiErr(e));
          }
        }}
      />

      {/* Preview drawer */}
      <PreviewDrawer
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title={`${tplDraft?.module_key || ""}.${tplDraft?.form_key || ""}`}
      >
        <div className={cn("p-4")}>
          {tplDraft ? (
            <DynamicForm layout={layoutCols as any} fields={previewFields} />
          ) : null}
        </div>
      </PreviewDrawer>
    </div>
  );
}
