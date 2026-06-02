// peoplehr/employees/employees/activeemployees/ActiveEmployees.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { LayoutList, SquarePlus, User, FileText } from "lucide-react";
import { toast } from "react-toastify";

import ActiveEmployeesGrid, { activeEmployeesGridMeta } from "./forms/ActiveEmployeesGrid";
import EmployeeForm from "./forms/EmployeeForm";
import EmployeeProfile from "./forms/EmployeeProfile";
import EmployeeDocuments from "./forms/EmployeeDocuments";

const buttons = [
  { key: "employees", label: "Employees", icon: LayoutList },
  { key: "new", label: "New Employee", icon: SquarePlus },
  { key: "profile", label: "Profile", icon: User },
  { key: "documents", label: "Documents", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  employees: null,
  new: EmployeeForm as FormComp,
  profile: EmployeeProfile as FormComp,
  documents: EmployeeDocuments as FormComp,
};

export default function ActiveEmployees() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("employees");
  const [pageTitle, setPageTitle] = useState<string>(activeEmployeesGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(activeEmployeesGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [formCtx, setFormCtx] = useState<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(activeEmployeesGridMeta.title);
      setPageSubtitle(activeEmployeesGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(activeEmployeesGridMeta.title);
      setPageSubtitle(activeEmployeesGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || activeEmployeesGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const ensureSelected = (nextKey: "profile" | "documents") => {
    if (!selectedRow) {
      toast.info("Select an employee first.");
      setActiveKey("employees");
      applyFormMeta("employees");
      return false;
    }
    setActiveKey(nextKey);
    applyFormMeta(nextKey);
    return true;
  };

  const handleButtonClick = (key: string) => {
    if (key === "employees") {
      setActiveKey("employees");
      setPageTitle(activeEmployeesGridMeta.title);
      setPageSubtitle(activeEmployeesGridMeta.subtitle);
      return;
    }

    if (key === "new") {
      setFormCtx({ action: "new", row: null });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }

    if (key === "profile") return void ensureSelected("profile");
    if (key === "documents") return void ensureSelected("documents");
  };

  const handleRowAction = (action: string, row: RowData) => {
    if (action === "select") {
      setSelectedRow(row);
      return;
    }

    setSelectedRow(row);

    if (action === "profile") {
      setActiveKey("profile");
      applyFormMeta("profile");
      return;
    }

    if (action === "documents") {
      setActiveKey("documents");
      applyFormMeta("documents");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || activeEmployeesGridMeta.title);
    setPageSubtitle(subtitle || activeEmployeesGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("employees");
    setPageTitle(activeEmployeesGridMeta.title);
    setPageSubtitle(activeEmployeesGridMeta.subtitle);
  };

  const contextRow = useMemo(() => selectedRow, [selectedRow]);

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[44px]")}>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm font-semibold truncate">{pageTitle}</h1>
            {pageSubtitle && <p className="text-xs text-muted-foreground truncate">{pageSubtitle}</p>}
          </div>

          <div
            className="
              flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(k) => handleButtonClick(k)} />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "employees" && (
          <ActiveEmployeesGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "new" && (
          <EmployeeForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "profile" && (
          <EmployeeProfile row={contextRow} onClose={handleCloseForm} onRowAction={handleRowAction} />
        )}

        {activeKey === "documents" && <EmployeeDocuments row={contextRow} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
