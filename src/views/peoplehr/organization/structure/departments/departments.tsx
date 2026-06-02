"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Building2, FolderPlus, FileText } from "lucide-react";

import DepartmentsGrid, {
  departmentsGridMeta,
} from "./forms/DepartmentsGrid";
import NewDepartmentForm from "./forms/NewDepartment";
import DepartmentsPDF from "./forms/PdfDepartments";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

/* ---------- HEADER TABS ---------- */

const buttons = [
  { key: "departments", label: "All Department's", icon: Building2 },
  { key: "newdepartment", label: "New Department", icon: FolderPlus },
  { key: "departmentspdf", label: "Department's Pdf", icon: FileText },
];

type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

const formMap: Record<string, FormComp | null> = {
  departments: null,
  newdepartment: NewDepartmentForm as FormComp,
  departmentspdf: DepartmentsPDF as FormComp,
};

/* ---------- MAIN PAGE ---------- */

export default function Departments() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("departments");

  const [pageTitle, setPageTitle] = useState<string>(
    departmentsGridMeta.title
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    departmentsGridMeta.subtitle
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [deptFormCtx, setDeptFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [deptPdfCtx, setDeptPdfCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(departmentsGridMeta.title);
      setPageSubtitle(departmentsGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(departmentsGridMeta.title);
      setPageSubtitle(departmentsGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || departmentsGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "departments") {
      setPageTitle(departmentsGridMeta.title);
      setPageSubtitle(departmentsGridMeta.subtitle);
      return;
    }

    if (key === "newdepartment") {
      setDeptFormCtx({
        action: "new",
        row: null,
      });
      applyFormMeta("newdepartment");
      return;
    }

    if (key === "departmentspdf") {
      setDeptPdfCtx({
        action: "view",
        row: selectedRow,
      });
      applyFormMeta("departmentspdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setDeptPdfCtx({ action: "view", row });
      setActiveKey("departmentspdf");
      applyFormMeta("departmentspdf");
      return;
    }

    if (action === "edit") {
      setDeptFormCtx({ action: "edit", row });
      setActiveKey("newdepartment");
      applyFormMeta("newdepartment");
      return;
    }

    if (action === "delete") {
      const code =
        (row.departmentCode as string) ||
        (row.departmentName as string) ||
        "";

      showConfirmToast({
        title: "Delete Department?",
        message: code
          ? `Are you sure you want to delete department ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this department? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Department deleted.");
          } catch (err) {
            console.error("Delete department error", err);
            toast.error("Failed to delete Department.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || departmentsGridMeta.title);
    setPageSubtitle(subtitle || departmentsGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("departments");
    setPageTitle(departmentsGridMeta.title);
    setPageSubtitle(departmentsGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      {/* HEADER */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex flex-col gap-1",
            "md:flex-row md:items-center md:justify-between md:h-[40px] md:py-0"
          )}
        >
          {/* Title */}
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle && (
              <p className="text-[11px] md:text-xs text-muted-foreground">
                {pageSubtitle}
              </p>
            )}
          </div>

          {/* ⭐ Only minimal border-change added here */}
          <div
            className="
              flex flex-wrap gap-4
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup
              buttons={buttons}
              activeKey={activeKey}
              onAction={(key) => handleButtonClick(key)}
            />
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "departments" && (
          <DepartmentsGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "newdepartment" && (
          <NewDepartmentForm
            action={deptFormCtx.action}
            row={deptFormCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "departmentspdf" && (
          <DepartmentsPDF row={deptPdfCtx.row} onClose={handleCloseForm} />
        )}
      </div>
    </div>
  );
}
