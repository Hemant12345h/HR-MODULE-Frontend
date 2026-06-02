// peoplehr/recruitment/recruitment/manpowerplanning/ManpowerPlanning.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { UsersRound, SquarePlus, FileText } from "lucide-react";

import ManpowerPlanningGrid, { manpowerPlanningGridMeta } from "./forms/ManpowerPlanningGrid";
import ManpowerPlanForm from "./forms/ManpowerPlanForm";
import ManpowerPlanningPDF from "./forms/ManpowerPlanningPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "plans", label: "Manpower Plans", icon: UsersRound },
  { key: "newplan", label: "New Plan", icon: SquarePlus },
  { key: "planpdf", label: "Plan Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  plans: null,
  newplan: ManpowerPlanForm as FormComp,
  planpdf: ManpowerPlanningPDF as FormComp,
};

export default function ManpowerPlanning() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("plans");
  const [pageTitle, setPageTitle] = useState<string>(manpowerPlanningGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(manpowerPlanningGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [formCtx, setFormCtx] = useState<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const [pdfCtx, setPdfCtx] = useState<{ action: string; row: RowData | null }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(manpowerPlanningGridMeta.title);
      setPageSubtitle(manpowerPlanningGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(manpowerPlanningGridMeta.title);
      setPageSubtitle(manpowerPlanningGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || manpowerPlanningGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "plans") {
      setPageTitle(manpowerPlanningGridMeta.title);
      setPageSubtitle(manpowerPlanningGridMeta.subtitle);
      return;
    }

    if (key === "newplan") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newplan");
      return;
    }

    if (key === "planpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("planpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("planpdf");
      applyFormMeta("planpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newplan");
      applyFormMeta("newplan");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newplan");
      applyFormMeta("newplan");
      return;
    }

    if (action === "delete") {
      const code = (row.planCode as string) || (row.planName as string) || "";

      showConfirmToast({
        title: "Delete Manpower Plan?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this plan? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Plan deleted.");
          } catch (err) {
            console.error("Delete plan error", err);
            toast.error("Failed to delete plan.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || manpowerPlanningGridMeta.title);
    setPageSubtitle(subtitle || manpowerPlanningGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("plans");
    setPageTitle(manpowerPlanningGridMeta.title);
    setPageSubtitle(manpowerPlanningGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[44px]")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle && <p className="text-xs text-muted-foreground">{pageSubtitle}</p>}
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
        {activeKey === "plans" && <ManpowerPlanningGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "newplan" && (
          <ManpowerPlanForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "planpdf" && <ManpowerPlanningPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
