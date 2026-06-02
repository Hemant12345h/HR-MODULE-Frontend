"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";

import { Layers3, FolderPlus, SlidersHorizontal } from "lucide-react";

import PayrollGroupsGrid, {
  payrollGroupsGridMeta,
} from "./forms/PayrollGroupsGrid";
import PayrollGroupForm, {
  payrollGroupFormMeta,
} from "./forms/PayrollGroupForm";
import SalaryComponentForm, {
  salaryComponentFormMeta,
} from "./forms/SalaryComponentForm";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

/* ---------- HEADER TABS ---------- */

const buttons = [
  { key: "groups", label: "Payroll Groups", icon: Layers3 },
  { key: "newgroup", label: "New Payroll Group", icon: FolderPlus },
  { key: "components", label: "Salary Components", icon: SlidersHorizontal },
];

type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

const formMap: Record<string, FormComp | null> = {
  groups: null,
  newgroup: PayrollGroupForm as FormComp,
  components: SalaryComponentForm as FormComp, // we show single form instance; later can be list + edit
};

export default function PayrollGroupsPage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("groups");

  const [pageTitle, setPageTitle] = useState<string>(
    payrollGroupsGridMeta.title
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    payrollGroupsGridMeta.subtitle
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [groupFormCtx, setGroupFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [componentFormCtx, setComponentFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(payrollGroupsGridMeta.title);
      setPageSubtitle(payrollGroupsGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(payrollGroupsGridMeta.title);
      setPageSubtitle(payrollGroupsGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || payrollGroupsGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "groups") {
      setPageTitle(payrollGroupsGridMeta.title);
      setPageSubtitle(payrollGroupsGridMeta.subtitle);
      return;
    }

    if (key === "newgroup") {
      setGroupFormCtx({ action: "new", row: null });
      applyFormMeta("newgroup");
      return;
    }

    if (key === "components") {
      setComponentFormCtx({ action: "new", row: null });
      applyFormMeta("components");
      return;
    }
  };

  const handleGroupRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "edit") {
      setGroupFormCtx({ action: "edit", row });
      setActiveKey("newgroup");
      applyFormMeta("newgroup");
      return;
    }

    if (action === "view") {
      // later can open PDF
      setGroupFormCtx({ action: "edit", row });
      setActiveKey("newgroup");
      applyFormMeta("newgroup");
      return;
    }

    if (action === "delete") {
      showConfirmToast({
        title: "Delete Payroll Group?",
        message: `Are you sure you want to delete payroll group ${
          (row.groupCode as string) || (row.groupName as string) || ""
        }? This action cannot be undone.`,
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: delete API
            toast.success("Payroll Group deleted.");
          } catch (err) {
            console.error("Delete payroll group error", err);
            toast.error("Failed to delete Payroll Group.");
          }
        },
      });
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || payrollGroupsGridMeta.title);
    setPageSubtitle(subtitle || payrollGroupsGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("groups");
    setPageTitle(payrollGroupsGridMeta.title);
    setPageSubtitle(payrollGroupsGridMeta.subtitle);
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
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle && (
              <p className="text-[11px] md:text-xs text-muted-foreground">
                {pageSubtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-4">
            {buttons.map((btn) => {
              const Icon = btn.icon;
              const active = btn.key === activeKey;
              return (
                <button
                  key={btn.key}
                  onClick={() => handleButtonClick(btn.key)}
                  className={cn(
                    "text-sm font-medium pb-1 transition-colors btn-pressable",
                    "hover:text-[hsl(var(--primary))]",
                    "border-b-[3px]",
                    active
                      ? "border-green-600 text-green-700 dark:text-green-400"
                      : "border-transparent"
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4" />
                    <span>{btn.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "groups" && (
          <PayrollGroupsGrid
            onRowAction={handleGroupRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "newgroup" && (
          <PayrollGroupForm
            action={groupFormCtx.action}
            row={groupFormCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "components" && (
          <SalaryComponentForm
            action={componentFormCtx.action}
            row={componentFormCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}
      </div>
    </div>
  );
}
