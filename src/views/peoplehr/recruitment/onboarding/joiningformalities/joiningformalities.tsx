// peoplehr/recruitment/onboarding/joiningformalities/JoiningFormalities.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { ClipboardCheck, FileText, SquarePlus } from "lucide-react";

import JoiningFormalitiesGrid, { joiningFormalitiesGridMeta } from "./forms/JoiningFormalitiesGrid";
import JoiningFormalitiesForm from "./forms/JoiningFormalitiesForm";
import JoiningFormalitiesPDF from "./forms/JoiningFormalitiesPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "formalities", label: "Formalities", icon: ClipboardCheck },
  { key: "newformality", label: "New Formality", icon: SquarePlus },
  { key: "formalitypdf", label: "Formality Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  formalities: null,
  newformality: JoiningFormalitiesForm as FormComp,
  formalitypdf: JoiningFormalitiesPDF as FormComp,
};

export default function JoiningFormalities() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("formalities");
  const [pageTitle, setPageTitle] = useState<string>(joiningFormalitiesGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(joiningFormalitiesGridMeta.subtitle);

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
      setPageTitle(joiningFormalitiesGridMeta.title);
      setPageSubtitle(joiningFormalitiesGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(joiningFormalitiesGridMeta.title);
      setPageSubtitle(joiningFormalitiesGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || joiningFormalitiesGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "formalities") {
      setPageTitle(joiningFormalitiesGridMeta.title);
      setPageSubtitle(joiningFormalitiesGridMeta.subtitle);
      return;
    }

    if (key === "newformality") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newformality");
      return;
    }

    if (key === "formalitypdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("formalitypdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("formalitypdf");
      applyFormMeta("formalitypdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newformality");
      applyFormMeta("newformality");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newformality");
      applyFormMeta("newformality");
      return;
    }

    if (action === "delete") {
      const code = (row.formalityCode as string) || (row.formalityName as string) || "";

      showConfirmToast({
        title: "Delete Formality?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this formality? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Formality deleted.");
          } catch (err) {
            console.error("Delete formality error", err);
            toast.error("Failed to delete formality.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || joiningFormalitiesGridMeta.title);
    setPageSubtitle(subtitle || joiningFormalitiesGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("formalities");
    setPageTitle(joiningFormalitiesGridMeta.title);
    setPageSubtitle(joiningFormalitiesGridMeta.subtitle);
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
        {activeKey === "formalities" && (
          <JoiningFormalitiesGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newformality" && (
          <JoiningFormalitiesForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "formalitypdf" && <JoiningFormalitiesPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
