// peoplehr/onboarding/prechecklist/PreChecklists.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { ClipboardCheck, FileText, SquarePlus } from "lucide-react";

import PreChecklistGrid, { preChecklistGridMeta } from "./forms/PreChecklistGrid";
import PreChecklistForm from "./forms/PreChecklistForm";
import PreChecklistPDF from "./forms/PreChecklistPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "tracker", label: "Checklist Tracker", icon: ClipboardCheck },
  { key: "new", label: "Assign Checklist", icon: SquarePlus },
  { key: "pdf", label: "Checklist Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  tracker: null,
  new: PreChecklistForm as FormComp,
  pdf: PreChecklistPDF as FormComp,
};

export default function PreChecklists() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("tracker");
  const [pageTitle, setPageTitle] = useState<string>(preChecklistGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(preChecklistGridMeta.subtitle);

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
      setPageTitle(preChecklistGridMeta.title);
      setPageSubtitle(preChecklistGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(preChecklistGridMeta.title);
      setPageSubtitle(preChecklistGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || preChecklistGridMeta.title;
    setPageTitle(btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "tracker") {
      setPageTitle(preChecklistGridMeta.title);
      setPageSubtitle(preChecklistGridMeta.subtitle);
      return;
    }

    if (key === "new") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("new");
      return;
    }

    if (key === "pdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("pdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("pdf");
      applyFormMeta("pdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }

    if (action === "close") {
      const code = (row.execCode as string) || (row.candidateName as string) || "";
      showConfirmToast({
        title: "Close Checklist?",
        message: code
          ? `Close checklist for ${code}? You can still view PDF, but updates should stop.`
          : "Close this checklist? You can still view PDF, but updates should stop.",
        yesLabel: "Yes, close",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Checklist closed.");
          } catch (err) {
            console.error("Close checklist error", err);
            toast.error("Failed to close checklist.");
          }
        },
      });
      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || preChecklistGridMeta.title);
    setPageSubtitle(subtitle || preChecklistGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("tracker");
    setPageTitle(preChecklistGridMeta.title);
    setPageSubtitle(preChecklistGridMeta.subtitle);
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
        {activeKey === "tracker" && <PreChecklistGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "new" && (
          <PreChecklistForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "pdf" && <PreChecklistPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
