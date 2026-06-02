"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

import { orgMasterData, type OrgMasterDef, type OrgMasterItemUI } from "../orgmaster.data";

function safeJsonParse(s: string): Record<string, any> {
  const raw = String(s ?? "").trim();
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    if (v && typeof v === "object") return v as any;
    return {};
  } catch {
    // keep it an object so backend JSON decode stays valid
    return { _raw: raw };
  }
}

export default function MasterForm({
  masterDef,
  mode,
  value,
  onClose,
  onSaved,
}: {
  masterDef: OrgMasterDef | null;
  mode: "new" | "edit";
  value: OrgMasterItemUI | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const masterKey = masterDef?.key || "";

  const [form, setForm] = useState<OrgMasterItemUI>({
    itemUUID: "",
    masterKey,

    scope: undefined,

    code: "",
    label: "",
    value: "",
    sortOrder: 0,
    status: "active",
    tags: [],
    meta: {},
    isSystem: false,
  });

  const [metaText, setMetaText] = useState<string>("{}");
  const [tagsText, setTagsText] = useState<string>("");

  useEffect(() => {
    if (mode === "edit" && value) {
      setForm({ ...value, masterKey });
      setMetaText(JSON.stringify(value.meta || {}, null, 2));
      setTagsText((value.tags || []).join(", "));
      return;
    }

    setForm({
      itemUUID: "",
      masterKey,
      scope: undefined,
      code: "",
      label: "",
      value: "",
      sortOrder: 0,
      status: "active",
      tags: [],
      meta: {},
      isSystem: false,
    });
    setMetaText("{}");
    setTagsText("");
  }, [mode, value, masterKey]);

  const fields: DynamicField[] = useMemo(() => {
    const topInfo = [
      `Key: ${masterKey || "—"}`,
      masterDef?.scope ? `Scope: ${masterDef.scope}` : null,
      masterDef?.valueMode ? `Value Mode: ${masterDef.valueMode}` : null,
    ]
      .filter(Boolean)
      .join(" • ");

    return [
      { type: "header", name: "h1", label: `${mode === "edit" ? "Edit" : "Add"} Value`, col: 12 },
      { type: "paragraph", name: "p0", label: topInfo, col: 12 },

      { name: "code", label: "Code", type: "text", col: 4, value: form.code || "" },
      { name: "label", label: "Label", type: "text", col: 8, value: form.label || "" },

      { name: "value", label: "Value (optional)", type: "text", col: 6, value: form.value || "" },
      { name: "sortOrder", label: "Sort Order", type: "number", col: 3, value: Number(form.sortOrder ?? 0) as any },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 3,
        value: (form.status || "active") as any,
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
      },

      { name: "tagsText", label: "Tags (comma separated)", type: "text", col: 12, value: tagsText },

      {
        name: "metaText",
        label: "Meta (JSON)",
        type: "textarea",
        col: 12,
        value: metaText,
        helpText: "Optional JSON object. Keep it {} if not needed.",
      },
    ];
  }, [form, mode, tagsText, metaText, masterDef, masterKey]);

  const onChange = (name: string, val: FieldValue) => {
    if (name === "tagsText") return setTagsText(String(val ?? ""));
    if (name === "metaText") return setMetaText(String(val ?? ""));
    setForm((p) => ({ ...p, [name]: val as any }));
  };

  const save = async () => {
    if (!masterKey) {
      toast.error("Select a master on left.");
      return;
    }

    const tags = String(tagsText || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

    const meta = safeJsonParse(metaText);

    try {
      await orgMasterData.upsertItem({
        ...form,
        masterKey,
        tags,
        meta,
      });

      toast.success("Saved.");
      onSaved();
    } catch (e: any) {
      toast.error(e?.message || "Save failed.");
    }
  };

  return (
    <div className="p-3 md:p-4">
      <Card className="p-4 rounded-none border bg-[hsl(var(--background))]">
        <div className="mb-3">
          <div className="text-sm font-semibold">{masterDef?.label || "Master"}</div>
          <div className="text-[11px] text-muted-foreground">
            Key: <span className="font-mono">{masterKey || "—"}</span>
            {masterDef?.scope ? (
              <>
                {" "}
                • Scope: <span className="font-mono">{masterDef.scope}</span>
              </>
            ) : null}
          </div>
        </div>

        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className={cn("flex justify-end gap-3 mt-5")}>
          <Button variant="outline" className="rounded-none btn-pressable" onClick={onClose}>
            Close
          </Button>
          <Button className="rounded-none btn-pressable" onClick={save}>
            Save
          </Button>
        </div>
      </Card>
    </div>
  );
}
