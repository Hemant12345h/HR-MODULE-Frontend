"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Factory, FolderPlus, FileText } from "lucide-react";

import CostCentersGrid, { costCentersGridMeta } from "./forms/CostCentersGrid";
import NewCostCenterForm from "./forms/CostCenterForm";
import CostCenterPDF from "./forms/PdfCostCenters";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

/* ---------------- BUTTONS ---------------- */

const buttons = [
  { key: "costcenters", label: "All Cost Center's", icon: Factory },
  { key: "newcostcenters", label: "New Cost Center", icon: FolderPlus },
  { key: "CostCenterPDF", label: "Cost Center's Pdf", icon: FileText },
];

type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

const formMap: Record<string, FormComp | null> = {
  costcenters: null,
  newcostcenters: NewCostCenterForm as FormComp,
  CostCenterPDF: CostCenterPDF as FormComp,
};

/* ---------------- MAIN PAGE ---------------- */

export default function Costcenters() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("costcenters");

  const [pageTitle, setPageTitle] = useState<string>(costCentersGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    costCentersGridMeta.subtitle
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [ccFormCtx, setCcFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [ccPdfCtx, setCcPdfCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(costCentersGridMeta.title);
      setPageSubtitle(costCentersGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(costCentersGridMeta.title);
      setPageSubtitle(costCentersGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || costCentersGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "costcenters") {
      setPageTitle(costCentersGridMeta.title);
      setPageSubtitle(costCentersGridMeta.subtitle);
      return;
    }

    if (key === "newcostcenters") {
      setCcFormCtx({
        action: "new",
        row: null,
      });
      applyFormMeta("newcostcenters");
      return;
    }

    if (key === "CostCenterPDF") {
      setCcPdfCtx({
        action: "view",
        row: selectedRow,
      });
      applyFormMeta("CostCenterPDF");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setCcPdfCtx({ action: "view", row });
      setActiveKey("CostCenterPDF");
      applyFormMeta("CostCenterPDF");
      return;
    }

    if (action === "edit") {
      setCcFormCtx({ action: "edit", row });
      setActiveKey("newcostcenters");
      applyFormMeta("newcostcenters");
      return;
    }

    if (action === "delete") {
      const code =
        (row.costCenterCode as string) || (row.costCenterName as string) || "";

      showConfirmToast({
        title: "Delete Cost Center?",
        message: code
          ? `Are you sure you want to delete cost center ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this cost center? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Cost Center deleted.");
          } catch (err) {
            console.error("Delete cost center error", err);
            toast.error("Failed to delete Cost Center.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || costCentersGridMeta.title);
    setPageSubtitle(subtitle || costCentersGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("costcenters");
    setPageTitle(costCentersGridMeta.title);
    setPageSubtitle(costCentersGridMeta.subtitle);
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

          {/* ⭐ UPDATED — highlight active tab just like cards */}
          <div
            className="
              flex flex-wrap gap-4
              [&_.btn-group-item-active]:border-l-[6px]
              [&_.btn-group-item-active]:pl-2
              [&_.btn-group-item-active]:border-[hsl(var(--primary))]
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
        {activeKey === "costcenters" && (
          <CostCentersGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "newcostcenters" && (
          <NewCostCenterForm
            action={ccFormCtx.action}
            row={ccFormCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "CostCenterPDF" && (
          <CostCenterPDF row={ccPdfCtx.row} onClose={handleCloseForm} />
        )}
      </div>
    </div>
  );
}
