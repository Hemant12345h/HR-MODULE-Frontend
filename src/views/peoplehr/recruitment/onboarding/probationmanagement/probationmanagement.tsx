// peoplehr/recruitment/onboarding/probationmanagement/ProbationManagement.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { ShieldCheck, FileText, SquarePlus } from "lucide-react";

import ProbationManagementGrid, { probationManagementGridMeta } from "./forms/ProbationManagementGrid";
import ProbationManagementForm from "./forms/ProbationManagementForm";
import ProbationManagementPDF from "./forms/ProbationManagementPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "probations", label: "Probations", icon: ShieldCheck },
  { key: "newprobation", label: "New Plan", icon: SquarePlus },
  { key: "probationpdf", label: "Plan Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  probations: null,
  newprobation: ProbationManagementForm as FormComp,
  probationpdf: ProbationManagementPDF as FormComp,
};

export default function ProbationManagement() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("probations");
  const [pageTitle, setPageTitle] = useState<string>(probationManagementGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(probationManagementGridMeta.subtitle);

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
      setPageTitle(probationManagementGridMeta.title);
      setPageSubtitle(probationManagementGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(probationManagementGridMeta.title);
      setPageSubtitle(probationManagementGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || probationManagementGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "probations") {
      setPageTitle(probationManagementGridMeta.title);
      setPageSubtitle(probationManagementGridMeta.subtitle);
      return;
    }

    if (key === "newprobation") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newprobation");
      return;
    }

    if (key === "probationpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("probationpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("probationpdf");
      applyFormMeta("probationpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newprobation");
      applyFormMeta("newprobation");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newprobation");
      applyFormMeta("newprobation");
      return;
    }

    if (action === "delete") {
      const code = (row.planCode as string) || (row.planName as string) || "";

      showConfirmToast({
        title: "Delete Plan?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this plan? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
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
    setPageTitle(title || probationManagementGridMeta.title);
    setPageSubtitle(subtitle || probationManagementGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("probations");
    setPageTitle(probationManagementGridMeta.title);
    setPageSubtitle(probationManagementGridMeta.subtitle);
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
        {activeKey === "probations" && (
          <ProbationManagementGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newprobation" && (
          <ProbationManagementForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "probationpdf" && <ProbationManagementPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
