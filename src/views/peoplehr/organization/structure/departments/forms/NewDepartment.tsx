// src/views/peoplehr/organization/structure/departments/forms/NewDepartment.tsx

"use client";

import { useEffect, useState } from "react";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type {
  DynamicField,
  FieldValue,
} from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";

import { toast } from "react-toastify";
import { DepartmentAPI } from "../api";
import type { DepartmentRow } from "../types";

export const formMeta = {
  title: "Department",
  subtitle: "Create or update department details",
};

type Props = {
  row?: DepartmentRow | null;
  action?: "new" | "edit" | "view" | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

export default function NewDepartmentForm({
  row,
  action,
  onClose,
  onTitleChange,
}: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  /* ---------------- INIT FORM DATA ---------------- */

  useEffect(() => {
    if (action === "edit" && row) {
      setForm({
        deptStatus: row.status ?? "active",

        businessunit: "",

        departmentCode: row.department_code ?? "",

        departmentName: row.department_name ?? "",

        shortName: row.short_name ?? "",

        costCenterId: row.cost_center_id ?? "",

        hod: row.hod_employee_id ?? "",

        deptEmail: row.department_email ?? "",

        deptPhone: row.department_phone ?? "",

        deptDescription: row.department_description ?? "",
      });
    } else {
      setForm({
        deptStatus: "active",
        businessunit: "",
        departmentCode: "",
        departmentName: "",
        shortName: "",
        costCenterId: "",
        hod: "",
        deptEmail: "",
        deptPhone: "",
        deptDescription: "",
      });
    }
  }, [row, action]);

  /* ---------------- TITLE ---------------- */

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") {
      onTitleChange("New Department", "Create a new department");
    } else if (action === "edit") {
      onTitleChange("Update Department", "Update department details");
    }
  }, [action, onTitleChange]);

  /* ---------------- FIELDS ---------------- */

  const fields: DynamicField[] = [
    {
      type: "header",
      label: "Department Details",
      name: "header",
      col: 12,
    },
    {
      name: "deptStatus",
      label: "Status",
      type: "select",
      col: 2,
      value: form.deptStatus ?? "active",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
    },
    {
      name: "businessunit",
      label: "Business Unit",
      type: "text",
      col: 3,
      value: form.businessunit ?? "",
    },
    {
      name: "departmentCode",
      label: "Department Code",
      type: "text",
      col: 3,
      value: form.departmentCode ?? "",
      placeholder: "HR01, IT01, FIN01",
    },
    {
      name: "departmentName",
      label: "Department Name",
      type: "text",
      col: 4,
      value: form.departmentName ?? "",
    },
    {
      name: "shortName",
      label: "Short Name",
      type: "text",
      col: 2,
      value: form.shortName ?? "",
    },
    {
      name: "costCenterId",
      label: "Cost Center ID",
      type: "text",
      col: 3,
      value: form.costCenterId ?? "",
    },
    {
      name: "hod",
      label: "Head of Department",
      type: "text",
      col: 3,
      value: form.hod ?? "",
    },
    {
      name: "deptEmail",
      label: "Email",
      type: "email",
      col: 3,
      value: form.deptEmail ?? "",
    },
    {
      name: "deptPhone",
      label: "Phone",
      type: "text",
      col: 3,
      value: form.deptPhone ?? "",
    },
    {
      name: "deptDescription",
      label: "Description",
      type: "textarea",
      col: 12,
      value: form.deptDescription ?? "",
    },
  ];

  /* ---------------- SUBMIT ---------------- */

  const submitForm = async () => {
    try {
      if (action === "edit" && row?.department_id) {
        await DepartmentAPI.update(
          row.department_id,
          {
            department_name:
              form.departmentName as string,

            short_name:
              form.shortName as string,

            cost_center_id: form.costCenterId
              ? Number(form.costCenterId)
              : undefined,

            hod_employee_id: form.hod
              ? Number(form.hod)
              : undefined,

            department_email:
              form.deptEmail as string,

            department_phone:
              form.deptPhone as string,

            department_description:
              form.deptDescription as string,

            status:
              form.deptStatus as
                | "active"
                | "inactive",
          }
        );

        toast.success("Department updated successfully");
      } else {
        await DepartmentAPI.create({
          department_code:
            form.departmentCode as string,

          department_name:
            form.departmentName as string,

          short_name:
            form.shortName as string,

          cost_center_id: form.costCenterId
            ? Number(form.costCenterId)
            : undefined,

          hod_employee_id: form.hod
            ? Number(form.hod)
            : undefined,

          department_email:
            form.deptEmail as string,

          department_phone:
            form.deptPhone as string,

          department_description:
            form.deptDescription as string,

          status:
            form.deptStatus as
              | "active"
              | "inactive",
        });

        toast.success("Department created successfully");
      }

      onClose?.();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save department");
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-5xl mx-auto p-4">
        <div className="border bg-[hsl(var(--card))] p-4 flex flex-col gap-4">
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

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => onClose?.()}
            >
              Cancel
            </Button>

            <Button onClick={submitForm}>
              {action === "edit"
                ? "Update"
                : "Save"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}