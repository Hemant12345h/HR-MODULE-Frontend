"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { BadgeCheck, FolderPlus, FileText } from "lucide-react";

import DesignationsGrid, {
  designationsGridMeta,
} from "./forms/DesignationsGrid";
import NewDesignationForm from "./forms/NewDesignations";
import DesignationsPdf from "./forms/PdfDesignations";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

/* ---------- HEADER TABS ---------- */

const buttons = [
  { key: "Designations", label: "All Designation's", icon: BadgeCheck },
  { key: "newDesignation", label: "New Designation", icon: FolderPlus },
  { key: "Designationspdf", label: "Designation's Pdf", icon: FileText },
];

type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

const formMap: Record<string, FormComp | null> = {
  Designations: null,
  newDesignation: NewDesignationForm as FormComp,
  Designationspdf: DesignationsPdf as FormComp,
};

/* ---------- MAIN PAGE ---------- */

export default function Designation() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("Designations");

  const [pageTitle, setPageTitle] = useState<string>(
    designationsGridMeta.title
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    designationsGridMeta.subtitle
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [desigFormCtx, setDesigFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [desigPdfCtx, setDesigPdfCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(designationsGridMeta.title);
      setPageSubtitle(designationsGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(designationsGridMeta.title);
      setPageSubtitle(designationsGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || designationsGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "Designations") {
      setPageTitle(designationsGridMeta.title);
      setPageSubtitle(designationsGridMeta.subtitle);
      return;
    }

    if (key === "newDesignation") {
      setDesigFormCtx({
        action: "new",
        row: null,
      });
      applyFormMeta("newDesignation");
      return;
    }

    if (key === "Designationspdf") {
      setDesigPdfCtx({
        action: "view",
        row: selectedRow,
      });
      applyFormMeta("Designationspdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setDesigPdfCtx({ action: "view", row });
      setActiveKey("Designationspdf");
      applyFormMeta("Designationspdf");
      return;
    }

    if (action === "edit") {
      setDesigFormCtx({ action: "edit", row });
      setActiveKey("newDesignation");
      applyFormMeta("newDesignation");
      return;
    }

    if (action === "delete") {
      const code =
        (row.designationCode as string) ||
        (row.designationName as string) ||
        "";

      showConfirmToast({
        title: "Delete Designation?",
        message: code
          ? `Are you sure you want to delete designation ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this designation? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Designation deleted.");
          } catch (err) {
            console.error("Delete designation error", err);
            toast.error("Failed to delete Designation.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || designationsGridMeta.title);
    setPageSubtitle(subtitle || designationsGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("Designations");
    setPageTitle(designationsGridMeta.title);
    setPageSubtitle(designationsGridMeta.subtitle);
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
          {/* Title + subtitle */}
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
        {activeKey === "Designations" && (
          <DesignationsGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "newDesignation" && (
          <NewDesignationForm
            action={desigFormCtx.action}
            row={desigFormCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "Designationspdf" && (
          <DesignationsPdf row={desigPdfCtx.row} onClose={handleCloseForm} />
        )}
      </div>
    </div>
  );
}
