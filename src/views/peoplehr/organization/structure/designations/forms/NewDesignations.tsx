//HrFrontend\src\views\peoplehr\organization\structure\designations\forms\NewDesignations.tsx

"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type {
  DynamicField,
  FieldValue,
} from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";

import { toast } from "react-toastify";

import {
  DesignationAPI,
  DesignationCreatePayload,
  DesignationUpdatePayload,
} from "../api";

export const formMeta = {
  title: "Update Designation",
  subtitle: "Manage designation hierarchy and job titles.",
};

type NewDesignationFormProps = {
  row?: RowData | null;
  action?: string | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;

  // refresh grid after save
  onSaved?: () => void;
};

function NewDesignationForm({
  row,
  action,
  onClose,
  onTitleChange,
  onSaved,
}: NewDesignationFormProps) {
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<Record<string, FieldValue>>({});

  /* ---------- TITLE META ---------- */

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") {
      onTitleChange(
        "New Designation",
        "Create a new designation."
      );
    } else {
      onTitleChange(
        formMeta.title,
        formMeta.subtitle
      );
    }
  }, [action, onTitleChange]);

  /* ---------- INITIAL DATA ---------- */

  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      designationCode:
        (row?.designationCode as FieldValue) ?? "",
      designationName:
        (row?.designationName as FieldValue) ?? "",
      shortName:
        (row?.shortName as FieldValue) ?? "",
      group:
        (row?.group as FieldValue) ?? "",
      status:
        (row?.status as FieldValue) ?? "active",
      description:
        (row?.description as FieldValue) ?? "",
    };

    setForm(initial);
  }, [row, action]);

  /* ---------- FIELDS ---------- */

  const fields: DynamicField[] = [
    {
      type: "header",
      name: "desigHeader",
      label: "Designation Details",
      col: 12,
    },

    {
      name: "designationCode",
      label: "Designation Code",
      type: "text",
      placeholder: "e.g. MGR01, EXE02",
      col: 2,
      value: form.designationCode ?? "",
    },

    {
      name: "designationName",
      label: "Designation Name",
      type: "text",
      placeholder:
        "Manager, Executive, Technician",
      col: 3,
      value: form.designationName ?? "",
    },

    {
      name: "shortName",
      label: "Short Name",
      type: "text",
      placeholder: "Mgr, Exec, Tech",
      col: 2,
      value: form.shortName ?? "",
    },

    {
      name: "group",
      label: "Group",
      type: "combo",
      col: 3,
      value: form.group ?? "",
      options: [
        { label: "Group A", value: "A" },
        { label: "Group B", value: "B" },
        { label: "Group C", value: "C" },
        { label: "Group D", value: "D" },
        { label: "Worker / Staff", value: "W" },
      ],
    },

    {
      name: "status",
      label: "Status",
      type: "select",
      col: 2,
      value: form.status ?? "active",
      options: [
        {
          label: "Active",
          value: "active",
        },
        {
          label: "Inactive",
          value: "inactive",
        },
      ],
    },

    {
      name: "description",
      label: "Description",
      type: "textarea",
      col: 12,
      placeholder:
        "Notes about this designation",
      value: form.description ?? "",
    },
  ];

  /* ---------- SAVE ---------- */

  const submitForm = async () => {
    try {
      setSaving(true);

      const payload: DesignationCreatePayload = {
        designation_code:
          String(form.designationCode || "").trim(),

        designation_name:
          String(form.designationName || "").trim(),

        short_name:
          String(form.shortName || "").trim(),

        designation_group:
          String(form.group || "").trim(),

        designation_description:
          String(form.description || "").trim(),

        status:
          (form.status as
            | "active"
            | "inactive") || "active",
      };

      if (!payload.designation_code) {
        toast.error("Designation Code is required");
        return;
      }

      if (!payload.designation_name) {
        toast.error("Designation Name is required");
        return;
      }

      if (!payload.short_name) {
        toast.error("Short Name is required");
        return;
      }

      /* ---------- CREATE ---------- */

      if (
        action === "new" ||
        !row?.designation_id
      ) {
        await DesignationAPI.create(payload);

        toast.success(
          "Designation created successfully"
        );
      }

      /* ---------- UPDATE ---------- */

      else {
        const updatePayload: DesignationUpdatePayload =
          payload;

        await DesignationAPI.update(
          Number(row.designation_id),
          updatePayload
        );

        toast.success(
          "Designation updated successfully"
        );
      }

      onSaved?.();
      onClose?.();
    } catch (error: any) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to save designation"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-5xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4">
          <DynamicForm
            layout={12}
            fields={fields}
            onChange={(name, value) =>
              setForm((prev) => ({
                ...prev,
                [name]: value,
              }))
            }
          />

          <div className="flex justify-end mt-2 gap-3">
            <Button
              variant="outline"
              onClick={() => onClose?.()}
            >
              Cancel
            </Button>

            <Button
              onClick={submitForm}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save Designation"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(NewDesignationForm as any).formMeta =
  formMeta;

export default NewDesignationForm;