"use client";

import React, { useMemo, type ReactNode } from "react";
import type { FormSchema, FieldSchema } from "../types/form.types";
import {
  normalizeChecklistChoices,
  normalizeChecklistRows,
} from "../checklist/checklist.utils";

function safeText(v: any) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "string") return v.trim() || "—";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) {
    if (!v.length) return "—";
    return (
      v
        .map((x) => {
          if (x == null) return "";
          if (typeof x === "string") return x;
          if (typeof x === "number" || typeof x === "boolean") return String(x);
          if (typeof x === "object") {
            if ("label" in x) return String((x as any).label || "");
            if ("value" in x) return String((x as any).value || "");
            if ("file_name" in x) return String((x as any).file_name || "");
            if ("name" in x) return String((x as any).name || "");
          }
          return String(x);
        })
        .filter(Boolean)
        .join(", ") || "—"
    );
  }
  if (typeof v === "object") {
    if ("label" in v) return String((v as any).label || "—");
    if ("value" in v) return String((v as any).value || "—");
    if ("file_name" in v) return String((v as any).file_name || "—");
    if ("name" in v) return String((v as any).name || "—");
    try {
      return JSON.stringify(v);
    } catch {
      return "—";
    }
  }
  return String(v);
}

function getDisplayValue(
  field: FieldSchema & any,
  values: Record<string, any>,
) {
  const val = values?.[field.key];

  if (val === undefined || val === null || val === "") {
    const dv = field.defaultValue;
    if (dv !== undefined && dv !== null && dv !== "") return safeText(dv);
    return "—";
  }

  if (field.type === "checkbox" || field.type === "toggle") {
    return val ? "Yes" : "No";
  }

  if (field.type === "daterange") {
    if (Array.isArray(val)) return val.map(safeText).join(" to ");
    if (typeof val === "object" && val) {
      const from = (val as any).from ?? (val as any).start;
      const to = (val as any).to ?? (val as any).end;
      return [safeText(from), safeText(to)].join(" to ");
    }
  }

  if (
    field.type === "file" ||
    field.type === "file-view" ||
    field.type === "image" ||
    field.type === "avatar" ||
    field.type === "signature"
  ) {
    if (Array.isArray(val)) {
      return (
        val
          .map((x) => x?.name || x?.file_name || x?.url || x?.path || "")
          .filter(Boolean)
          .join(", ") || "Attached"
      );
    }

    if (typeof val === "object" && val) {
      return (
        val.name ||
        val.file_name ||
        val.url ||
        val.path ||
        (val.file?.name ?? "") ||
        "Attached"
      );
    }

    return safeText(val);
  }

  return safeText(val);
}

function guessFileBaseUrl() {
  return String(import.meta.env.VITE_FILES_BASE_URL || "").replace(/\/+$/, "");
}

function fileUrl(storageKey?: string | null) {
  const s = String(storageKey || "").trim();
  if (!s) return "";
  if (/^(https?:\/\/|blob:|data:)/i.test(s)) return s;
  const base = guessFileBaseUrl();
  const path = s.startsWith("/") ? s : `/${s}`;
  return base ? `${base}${path}` : path;
}

function extractImageUrls(val: any): string[] {
  const toUrl = (x: any) => {
    if (!x) return "";
    if (typeof x === "string") return fileUrl(x);
    if (typeof x === "object") {
      if (typeof x.url === "string" && x.url.trim()) return fileUrl(x.url);
      if (typeof x.storage_key === "string" && x.storage_key.trim())
        return fileUrl(x.storage_key);
      if (typeof x.path === "string" && x.path.trim()) return fileUrl(x.path);
      if (
        typeof x.file_name === "string" &&
        x.file_name.trim() &&
        typeof x.storage_key === "string"
      ) {
        return fileUrl(x.storage_key);
      }
    }
    return "";
  };

  if (Array.isArray(val)) return val.map(toUrl).filter(Boolean);
  return [toUrl(val)].filter(Boolean);
}

function isProbablyImage(val: any) {
  const checkOne = (x: any) => {
    const name = String(
      x?.file_name || x?.name || x?.url || x?.storage_key || x?.path || x || "",
    ).toLowerCase();

    if (typeof x === "string") {
      return (
        /\.(png|jpg|jpeg|gif|webp|bmp|svg)$/i.test(name) ||
        /^data:image\//i.test(name)
      );
    }

    const kind = String(x?.file_kind || "").toLowerCase();
    const mime = String(x?.mime_type || x?.type || "").toLowerCase();

    return (
      kind === "image" ||
      mime.startsWith("image/") ||
      /\.(png|jpg|jpeg|gif|webp|bmp|svg)$/i.test(name)
    );
  };

  if (Array.isArray(val)) return val.some(checkOne);
  return checkOne(val);
}

function collectAttachments(values: Record<string, any>) {
  const out: Array<{
    fieldKey: string;
    name: string;
    url: string;
    kind: string;
  }> = [];

  const pushOne = (fieldKey: string, x: any) => {
    if (!x) return;

    const url = fileUrl(
      typeof x === "string" ? x : x?.url || x?.storage_key || x?.path || "",
    );

    const name =
      (typeof x === "object" &&
        (x?.file_name || x?.name || x?.url || x?.storage_key || x?.path)) ||
      (typeof x === "string" ? x : "");

    const kind = String(
      (typeof x === "object" && (x?.file_kind || x?.mime_type || x?.type)) ||
        "",
    ).toLowerCase();

    if (!url) return;

    out.push({
      fieldKey,
      name: String(name || "Attachment"),
      url,
      kind,
    });
  };

  Object.entries(values || {}).forEach(([fieldKey, val]) => {
    if (!val) return;
    if (isProbablyImage(val)) return;

    if (Array.isArray(val)) {
      val.forEach((x) => pushOne(fieldKey, x));
      return;
    }

    if (typeof val === "object") {
      pushOne(fieldKey, val);
      return;
    }

    if (typeof val === "string") {
      if (
        /^(https?:\/\/|blob:|data:|\/)/i.test(val) ||
        /\.[a-z0-9]{2,5}($|\?)/i.test(val)
      ) {
        pushOne(fieldKey, val);
      }
    }
  });

  const seen = new Set<string>();
  return out.filter((x) => {
    const k = `${x.fieldKey}|${x.url}|${x.name}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function ChecklistPrintBlock({
  field,
  values,
}: {
  field: FieldSchema & any;
  values: Record<string, any>;
}) {
  const title = String(field.label ?? "").trim();
  const choices = normalizeChecklistChoices(field.choices);
  const rows = normalizeChecklistRows(field.checklistRows);

  const mapValue =
    values?.[field.key] && typeof values[field.key] === "object"
      ? values[field.key]
      : {};

  return (
    <div className="col-span-12 space-y-2">
      {!!title && (
        <div className="text-[12px] whitespace-pre-wrap font-medium">
          {title}
        </div>
      )}

      <div className="overflow-hidden">
        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="border px-2 py-2 text-left w-[55px]">S.No</th>
              <th className="border px-2 py-2 text-left">Context</th>
              {choices.map((c) => (
                <th
                  key={c.id}
                  className="border px-2 py-2 text-center min-w-[60px]"
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, idx) => {
              const selected = mapValue?.[row.id] ?? null;

              return (
                <tr key={row.id}>
                  <td className="border px-2 py-2 align-top">{idx + 1}</td>
                  <td className="border px-2 py-2 align-top whitespace-pre-wrap">
                    {row.text}
                  </td>

                  {choices.map((c) => {
                    const checked = selected === c.value;
                    return (
                      <td
                        key={c.id}
                        className={`border px-2 py-2 text-center align-middle ${
                          checked ? "bg-green-100 font-semibold" : ""
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PrintField({
  field,
  values,
}: {
  field: FieldSchema & any;
  values: Record<string, any>;
}) {
  if (field.type === "header") {
    return (
      <div className="col-span-12">
        <div className="text-[16px] font-semibold">{field.label || "—"}</div>
      </div>
    );
  }

  if (field.type === "paragraph") {
    return (
      <div className="col-span-12 text-[12px] text-gray-700 whitespace-pre-wrap">
        {field.label || "—"}
      </div>
    );
  }

  if (field.type === "divider") {
    return <div className="col-span-12 border-t my-1" />;
  }

  if (field.type === "spacer") {
    return (
      <div
        className="col-span-12"
        style={{ height: Number(field.height || 12) }}
      />
    );
  }

  if (field.type === "note") {
    const v = String(field.noteVariant || "info").toLowerCase();

    const cls =
      v === "warning"
        ? "bg-yellow-50 border-yellow-200 text-yellow-900"
        : v === "error"
          ? "bg-red-50 border-red-200 text-red-900"
          : v === "success"
            ? "bg-green-50 border-green-200 text-green-900"
            : "bg-blue-50 border-blue-200 text-blue-900";

    return (
      <div className="col-span-12">
        <div className={`px-3 py-2 text-[12px] ${cls}`}>
          {field.label || "—"}
        </div>
      </div>
    );
  }

  if (field.type === "checklist") {
    return <ChecklistPrintBlock field={field} values={values} />;
  }

  if (field.type === "file" || field.type === "file-view") {
    return null;
  }

  const rawVal = values?.[field.key];

  if (
    field.type === "image" ||
    field.type === "avatar" ||
    field.type === "signature"
  ) {
    const urls = extractImageUrls(rawVal);

    return (
      <div className="px-2 py-2 min-h-[54px] break-inside-avoid">
        <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
          <span>{field.label || field.key || "Field"}</span>
          {field.required ? <span className="text-red-500">*</span> : null}
        </div>

        {!urls.length ? (
          <div className="text-[12px] text-gray-900 whitespace-pre-wrap break-words">
            —
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {urls.map((src, idx) => (
              <img
                key={`${field.key}-${idx}`}
                src={src}
                alt={field.label || "image"}
                className="max-h-[180px] max-w-full object-contain"
              />
            ))}
          </div>
        )}

        {field.helperRight ? (
          <div className="text-[10px] text-gray-500 mt-1 text-right">
            {field.helperRight}
          </div>
        ) : null}
      </div>
    );
  }

  const val = getDisplayValue(field, values);

  return (
    <div className="px-2 py-2 min-h-[54px] break-inside-avoid">
      <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
        <span>{field.label || field.key || "Field"}</span>
        {field.required ? <span className="text-red-500">*</span> : null}
      </div>

      <div className="text-[12px] text-gray-900 whitespace-pre-wrap break-words">
        {val}
      </div>

      {field.helperRight ? (
        <div className="text-[10px] text-gray-500 mt-1 text-right">
          {field.helperRight}
        </div>
      ) : null}
    </div>
  );
}

export default function FormPrintDoc({
  form,
  values = {},
  title,
  subtitle,
  headerContent,
}: {
  form: FormSchema;
  values?: Record<string, any>;
  title?: string;
  subtitle?: string;
  headerContent?: ReactNode;
}) {
  const blocks = useMemo(() => form?.layout ?? [], [form]);
  const attachments = useMemo(() => collectAttachments(values || {}), [values]);

  return (
    <div className="bg-white text-black p-4">
      {headerContent ? (
        <div className="border-b pb-2 mb-4">{headerContent}</div>
      ) : (
        <div className="border-b pb-2 mb-4">
          <div className="text-[16px] font-semibold">
            {title || form?.name || "Form Preview"}
          </div>

          {subtitle ? (
            <div className="text-[11px] text-gray-600 mt-1">{subtitle}</div>
          ) : null}
        </div>
      )}

      <div className="space-y-4">
        {blocks.map((block) => {
          const fields = block?.fields ?? [];
          const grid = Number(block?.grid || 1);

          const template =
            grid === 6
              ? "repeat(6, minmax(0, 1fr))"
              : grid === 4
                ? "repeat(4, minmax(0, 1fr))"
                : grid === 3
                  ? "repeat(3, minmax(0, 1fr))"
                  : grid === 2
                    ? "repeat(2, minmax(0, 1fr))"
                    : "repeat(1, minmax(0, 1fr))";

          return (
            <div key={block.id} className="space-y-3">
              {(block as any).title ? (
                <div className="text-[13px] font-semibold">
                  {(block as any).title}
                </div>
              ) : null}

              <div
                className="grid gap-3"
                style={{ gridTemplateColumns: template }}
              >
                {fields.map((field) => (
                  <PrintField
                    key={field.id}
                    field={field as any}
                    values={values}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {attachments.length ? (
          <div className="border p-3 space-y-3">
            <div className="text-[14px] font-semibold">Attachments</div>

            <div className="space-y-2">
              {attachments.map((a, idx) => {
                const isPdf =
                  a.kind.includes("pdf") ||
                  /\.pdf($|\?)/i.test(a.name) ||
                  /\.pdf($|\?)/i.test(a.url);

                return (
                  <div
                    key={`${a.fieldKey}-${a.url}-${idx}`}
                    className="px-3 py-2 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium break-all">
                        {a.name || "Attachment"}
                      </div>

                      <div className="text-[10px] text-gray-500">
                        Field: {a.fieldKey}
                        {isPdf ? " • PDF" : ""}
                      </div>
                    </div>

                    <a
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[12px] underline shrink-0"
                    >
                      Open
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
