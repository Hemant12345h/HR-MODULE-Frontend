// src\compos\formbuilder\renderer\DynamicFormRenderer.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormSchema, FieldSchema } from "../types/form.types";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type {
  DynamicField,
  FieldValue,
} from "@/compos/DynamicForms/inputs/types";

function mapFieldToDynamic(
  field: FieldSchema,
  blockGrid: number,
  readonlyAll = false,
): (DynamicField & { defaultValue?: FieldValue }) | null {
  const col = (() => {
    if (!blockGrid || blockGrid <= 0) return 12;
    const span = Math.floor(12 / blockGrid);
    if (span < 1) return 1;
    if (span > 12) return 12;
    return span;
  })();

  const fieldReadOnly = readonlyAll || !!(field as any).logic?.readOnly;

  const base: DynamicField & { defaultValue?: FieldValue } = {
    name: field.key,
    label: field.label,
    type: field.type as any,
    col,

    placeholder: (field as any).placeholder,
    options: (field as any).options,

    required: !!(field as any).required,
    help: !!(field as any).help,
    helpText: (field as any).helpText,
    helperRight: (field as any).helperRight,

    readonly: fieldReadOnly,
    // @ts-ignore
    readOnly: fieldReadOnly,
    // @ts-ignore
    disabled: fieldReadOnly,

    defaultValue: (field as any).defaultValue as FieldValue,

    min: (field as any).min,
    max: (field as any).max,
    step: (field as any).step,

    rows: (field as any).rows,
    minRows: (field as any).minRows,
    autoGrow: (field as any).autoGrow,

    accept: (field as any).accept,
    gap: (field as any).gap,

    fromYear: (field as any).fromYear,
    toYear: (field as any).toYear,

    height: (field as any).height,
    noteVariant: (field as any).noteVariant,

    choices: (field as any).choices,
    checklistRows: (field as any).checklistRows,

    dropdownKey: (field as any).dropdownKey,
    dropdownStatus: (field as any).dropdownStatus,
  };

  switch (field.type) {
    case "text":
    case "email":
    case "password":
    case "number":
    case "textarea":
    case "select":
    case "multiselect":
    case "combo":
    case "checkbox":
    case "toggle":
    case "radio":
    case "date":
    case "daterange":
    case "file":
    case "file-view":
    case "image":
    case "avatar":
    case "color":
    case "signature":
    case "header":
    case "paragraph":
    case "divider":
    case "spacer":
    case "note":
    case "checklist":
      return base;

    case "timepicker":
      return { ...base, type: "timepicker", gap: (field as any).gap ?? 15 };

    default:
      return null;
  }
}

/* ---------------- MULTIPART HELPERS ---------------- */

type FileRef = {
  field: string;
  index?: number;
  name: string;
  size: number;
  type: string;
};

function isFile(v: any): v is File {
  return typeof File !== "undefined" && v instanceof File;
}

function fileMeta(f: File, index?: number) {
  return {
    __type: "File",
    index,
    name: f.name,
    size: f.size,
    type: f.type,
  };
}

function buildMultipart(values: Record<string, any>) {
  const fd = new FormData();
  const jsonValues: Record<string, any> = {};
  const fileRefs: FileRef[] = [];

  for (const [k, v] of Object.entries(values || {})) {
    if (isFile(v)) {
      fd.append(k, v, v.name);
      jsonValues[k] = fileMeta(v);
      fileRefs.push({ field: k, name: v.name, size: v.size, type: v.type });
      continue;
    }

    if (v && typeof v === "object" && isFile((v as any).file)) {
      const f: File = (v as any).file;
      fd.append(k, f, f.name);
      jsonValues[k] = { ...(v as any), file: fileMeta(f) };
      fileRefs.push({ field: k, name: f.name, size: f.size, type: f.type });
      continue;
    }

    if (Array.isArray(v)) {
      const arrJson: any[] = [];
      v.forEach((it, idx) => {
        if (isFile(it)) {
          fd.append(k, it, it.name);
          arrJson.push(fileMeta(it, idx));
          fileRefs.push({
            field: k,
            index: idx,
            name: it.name,
            size: it.size,
            type: it.type,
          });
          return;
        }
        if (it && typeof it === "object" && isFile((it as any).file)) {
          const f: File = (it as any).file;
          fd.append(k, f, f.name);
          arrJson.push({ ...(it as any), file: fileMeta(f, idx) });
          fileRefs.push({
            field: k,
            index: idx,
            name: f.name,
            size: f.size,
            type: f.type,
          });
          return;
        }
        arrJson.push(it);
      });
      jsonValues[k] = arrJson;
      continue;
    }

    jsonValues[k] = v;
  }

  fd.append("values", JSON.stringify(jsonValues));
  return { formData: fd, jsonValues, fileRefs, hasFiles: fileRefs.length > 0 };
}

/* ---------------- HELPERS ---------------- */

function shallowEqualValues(
  a: Record<string, FieldValue>,
  b: Record<string, FieldValue>,
) {
  const ak = Object.keys(a || {});
  const bk = Object.keys(b || {});
  if (ak.length !== bk.length) return false;

  for (const k of ak) {
    if (!(k in (b || {}))) return false;
    if (a[k] !== b[k]) return false;
  }
  return true;
}

/* ---------------- COMPONENT ---------------- */

export default function DynamicFormRenderer({
  form,
  readonly = false,
  initialValues,
  onChange,
}: {
  form: FormSchema;
  readonly?: boolean;
  initialValues?: Record<string, FieldValue>;
  onChange?: (
    key: string,
    value: FieldValue,
    values: Record<string, FieldValue>,
  ) => void;
}) {
  const defaultMap = useMemo(() => {
    const out: Record<string, FieldValue> = {};
    for (const block of form.layout ?? []) {
      for (const f of block.fields ?? []) {
        const dv = (f as any).defaultValue as FieldValue;
        if (dv !== undefined) out[f.key] = dv;
      }
    }
    return out;
  }, [form]);

  const mergedInitials = useMemo(
    () => ({ ...defaultMap, ...(initialValues || {}) }),
    [defaultMap, initialValues],
  );

  const [values, setValues] =
    useState<Record<string, FieldValue>>(mergedInitials);

  useEffect(() => {
    setValues((prev) => {
      if (shallowEqualValues(prev, mergedInitials)) return prev;
      return mergedInitials;
    });
  }, [mergedInitials]);

  const update = (key: string, val: FieldValue) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val };
      onChange?.(key, val, next);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {(form.layout || []).map((block) => {
        const dynamicFields: DynamicField[] = (block.fields || [])
          .map((field) => mapFieldToDynamic(field, block.grid, readonly))
          .filter((f): f is DynamicField => f !== null)
          .map((f: any) => ({
            ...f,
            value: values[f.name] ?? f.defaultValue ?? null,
          }));

        if (!dynamicFields.length) return null;

        return (
          <div key={block.id} className="space-y-3">
            <DynamicForm layout={12} fields={dynamicFields} onChange={update} />
          </div>
        );
      })}
    </div>
  );
}
