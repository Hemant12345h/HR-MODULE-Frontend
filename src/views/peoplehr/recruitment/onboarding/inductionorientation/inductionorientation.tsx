// peoplehr/recruitment/onboarding/inductionorientation/InductionOrientation.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Presentation, FileText, SquarePlus } from "lucide-react";

import InductionOrientationGrid, { inductionOrientationGridMeta } from "./forms/InductionOrientationGrid";
import InductionOrientationForm from "./forms/InductionOrientationForm";
import InductionOrientationPDF from "./forms/InductionOrientationPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "sessions", label: "Sessions", icon: Presentation },
  { key: "newsession", label: "New Session", icon: SquarePlus },
  { key: "sessionpdf", label: "Session Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  sessions: null,
  newsession: InductionOrientationForm as FormComp,
  sessionpdf: InductionOrientationPDF as FormComp,
};

export default function InductionOrientation() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("sessions");
  const [pageTitle, setPageTitle] = useState<string>(inductionOrientationGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(inductionOrientationGridMeta.subtitle);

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
      setPageTitle(inductionOrientationGridMeta.title);
      setPageSubtitle(inductionOrientationGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(inductionOrientationGridMeta.title);
      setPageSubtitle(inductionOrientationGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || inductionOrientationGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "sessions") {
      setPageTitle(inductionOrientationGridMeta.title);
      setPageSubtitle(inductionOrientationGridMeta.subtitle);
      return;
    }

    if (key === "newsession") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newsession");
      return;
    }

    if (key === "sessionpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("sessionpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("sessionpdf");
      applyFormMeta("sessionpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newsession");
      applyFormMeta("newsession");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newsession");
      applyFormMeta("newsession");
      return;
    }

    if (action === "delete") {
      const code = (row.sessionCode as string) || (row.sessionTitle as string) || "";

      showConfirmToast({
        title: "Delete Session?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this session? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Session deleted.");
          } catch (err) {
            console.error("Delete session error", err);
            toast.error("Failed to delete session.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || inductionOrientationGridMeta.title);
    setPageSubtitle(subtitle || inductionOrientationGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("sessions");
    setPageTitle(inductionOrientationGridMeta.title);
    setPageSubtitle(inductionOrientationGridMeta.subtitle);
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
        {activeKey === "sessions" && (
          <InductionOrientationGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newsession" && (
          <InductionOrientationForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "sessionpdf" && <InductionOrientationPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
