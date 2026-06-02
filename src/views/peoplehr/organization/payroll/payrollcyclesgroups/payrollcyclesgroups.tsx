// src/views/payroll/cycles/PayrollCyclePage.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";

import {
  CalendarRange,
  SquarePlus,
  Layers,
  FileText,
} from "lucide-react";

import CycleGrid, { cycleGridMeta } from "./forms/CycleGrid";
import CycleForm, { cycleFormMeta } from "./forms/CycleForm";
import AssignGroups, { AssignGroupsMeta } from "./forms/AssignGroups";
import CyclePdf from "./forms/CyclePdf";

import type { RowData } from "@/compos/DataTablePro/types";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

/* ---------------- Header Buttons ---------------- */

const buttons = [
  { key: "cycles", label: "All Cycles", icon: CalendarRange },
  { key: "newcycle", label: "Create Cycle", icon: SquarePlus },
  { key: "assign", label: "Assign Groups", icon: Layers },
  { key: "pdf", label: "PDF View", icon: FileText },
];

const formMap: Record<string, FormComp | null> = {
  cycles: null,
  newcycle: CycleForm as FormComp,
  assign: AssignGroups as FormComp,
  pdf: CyclePdf as FormComp,
};

/* ---------------- Parent Component ---------------- */

export default function PayrollCyclePage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("cycles");
  const [pageTitle, setPageTitle] = useState<string>(cycleGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    cycleGridMeta.subtitle
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [ctx, setCtx] = useState<any>({
    action: "cycles",
    row: null,
  });

  /* ---------------- Title Handling ---------------- */

  const applyFormMeta = (key: string) => {
    const form = formMap[key];

    if (!form) {
      setPageTitle(cycleGridMeta.title);
      setPageSubtitle(cycleGridMeta.subtitle);
      return;
    }

    const meta = form.formMeta;
    if (!meta) {
      setPageTitle(cycleGridMeta.title);
      setPageSubtitle(cycleGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const title = meta.title || cycleGridMeta.title;
    const finalTitle = btnLabel ? `${title} – ${btnLabel}` : title;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  /* ---------------- Tab Click ---------------- */

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "cycles") {
      setCtx({ action: "cycles", row: null });
      setPageTitle(cycleGridMeta.title);
      setPageSubtitle(cycleGridMeta.subtitle);
      return;
    }

    if (key === "newcycle") {
      setCtx({ action: "new", row: null });
      applyFormMeta("newcycle");
      return;
    }

    if (key === "assign") {
      setCtx({
        action: "assign",
        row: selectedRow,
      });
      applyFormMeta("assign");
      return;
    }

    if (key === "pdf") {
      setCtx({
        action: "pdf",
        row: selectedRow,
      });
      applyFormMeta("pdf");
      return;
    }
  };

  /* ---------------- Row Actions ---------------- */

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "pdf") {
      setActiveKey("pdf");
      setCtx({ action: "pdf", row });
      applyFormMeta("pdf");
      return;
    }

    if (action === "edit") {
      setActiveKey("newcycle");
      setCtx({ action: "edit", row });
      applyFormMeta("newcycle");
      return;
    }

    if (action === "delete") {
      showConfirmToast({
        title: "Delete Payroll Cycle?",
        message: `Are you sure you want to delete cycle ${row.cycleName}?`,
        yesLabel: "Delete",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Cycle deleted.");
        },
      });
    }
  };

  /* ---------------- Close form → back to grid ---------------- */

  const handleClose = () => {
    setActiveKey("cycles");
    setPageTitle(cycleGridMeta.title);
    setPageSubtitle(cycleGridMeta.subtitle);
  };

  /* ---------------- Render ---------------- */

  const ActiveComponent = activeKey === "cycles" ? null : formMap[activeKey];

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      {/* ---------------- HEADER ---------------- */}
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

          {/* Tabs */}
          <div className="flex flex-wrap gap-4">
            {buttons.map((btn) => {
              const Icon = btn.icon;
              const active = btn.key === activeKey;
              return (
                <button
                  key={btn.key}
                  onClick={() => handleButtonClick(btn.key)}
                  className={cn(
                    "text-sm font-medium pb-1 btn-pressable border-b-[3px]",
                    active
                      ? "border-green-600 text-green-700 dark:text-green-400"
                      : "border-transparent hover:text-[hsl(var(--primary))]"
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4" />
                    {btn.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------------- CONTENT ---------------- */}
      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "cycles" && (
          <CycleGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {ActiveComponent && (
          <ActiveComponent
            action={ctx.action}
            row={ctx.row}
            onClose={handleClose}
          />
        )}
      </div>
    </div>
  );
}
