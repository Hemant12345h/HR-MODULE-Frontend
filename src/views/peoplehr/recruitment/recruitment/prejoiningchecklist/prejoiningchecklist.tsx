// peoplehr/recruitment/recruitment/prejoiningchecklist/PreJoiningChecklist.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { ClipboardList, FileText, SquarePlus } from "lucide-react";

import PreJoiningChecklistGrid, { preJoiningChecklistGridMeta } from "./forms/PreJoiningChecklistGrid";
import PreJoiningChecklistForm from "./forms/PreJoiningChecklistForm";
import PreJoiningChecklistPDF from "./forms/PreJoiningChecklistPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "checklists", label: "Checklists", icon: ClipboardList },
  { key: "newchecklist", label: "New Checklist", icon: SquarePlus },
  { key: "checklistpdf", label: "Checklist Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  checklists: null,
  newchecklist: PreJoiningChecklistForm as FormComp,
  checklistpdf: PreJoiningChecklistPDF as FormComp,
};

export default function PreJoiningChecklist() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("checklists");
  const [pageTitle, setPageTitle] = useState<string>(preJoiningChecklistGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(preJoiningChecklistGridMeta.subtitle);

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
      setPageTitle(preJoiningChecklistGridMeta.title);
      setPageSubtitle(preJoiningChecklistGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(preJoiningChecklistGridMeta.title);
      setPageSubtitle(preJoiningChecklistGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || preJoiningChecklistGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "checklists") {
      setPageTitle(preJoiningChecklistGridMeta.title);
      setPageSubtitle(preJoiningChecklistGridMeta.subtitle);
      return;
    }

    if (key === "newchecklist") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newchecklist");
      return;
    }

    if (key === "checklistpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("checklistpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("checklistpdf");
      applyFormMeta("checklistpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newchecklist");
      applyFormMeta("newchecklist");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newchecklist");
      applyFormMeta("newchecklist");
      return;
    }

    if (action === "delete") {
      const code = (row.checklistCode as string) || (row.checklistName as string) || "";

      showConfirmToast({
        title: "Delete Checklist?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this checklist? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Checklist deleted.");
          } catch (err) {
            console.error("Delete checklist error", err);
            toast.error("Failed to delete checklist.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || preJoiningChecklistGridMeta.title);
    setPageSubtitle(subtitle || preJoiningChecklistGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("checklists");
    setPageTitle(preJoiningChecklistGridMeta.title);
    setPageSubtitle(preJoiningChecklistGridMeta.subtitle);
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
        {activeKey === "checklists" && (
          <PreJoiningChecklistGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newchecklist" && (
          <PreJoiningChecklistForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "checklistpdf" && <PreJoiningChecklistPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
