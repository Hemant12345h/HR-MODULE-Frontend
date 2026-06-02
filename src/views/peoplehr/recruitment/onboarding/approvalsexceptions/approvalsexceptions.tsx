// peoplehr/recruitment/onboarding/approvalsexceptions/ApprovalsExceptions.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { ClipboardCheck, SquareArrowOutUpRight, FileText, ShieldAlert } from "lucide-react";

import ApprovalsExceptionsGrid, { approvalsExceptionsGridMeta } from "./forms/ApprovalsExceptionsGrid";
import ApprovalsExceptionsForm from "./forms/ApprovalsExceptionsForm";
import ApprovalsExceptionsPDF from "./forms/ApprovalsExceptionsPDF";

const buttons = [
  { key: "worklist", label: "Worklist", icon: ClipboardCheck },
  { key: "review", label: "Review", icon: SquareArrowOutUpRight },
  { key: "pdf", label: "PDF", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  worklist: null,
  review: ApprovalsExceptionsForm as FormComp,
  pdf: ApprovalsExceptionsPDF as FormComp,
};

export default function ApprovalsExceptions() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState("worklist");
  const [pageTitle, setPageTitle] = useState(approvalsExceptionsGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState(approvalsExceptionsGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);
  const [pdfRow, setPdfRow] = useState<RowData | null>(null);

  const applyMeta = (key: string) => {
    const comp = formMap[key];
    if (!comp) {
      setPageTitle(approvalsExceptionsGridMeta.title);
      setPageSubtitle(approvalsExceptionsGridMeta.subtitle);
      return;
    }
    const meta = (comp as FormComp).formMeta;
    setPageTitle(meta?.title || approvalsExceptionsGridMeta.title);
    setPageSubtitle(meta?.subtitle || "");
  };

  const openReview = (row: RowData) => {
    setSelectedRow(row);
    setActiveKey("review");
    applyMeta("review");
  };

  const openPdf = (row?: RowData | null) => {
    setPdfRow(row || selectedRow);
    setActiveKey("pdf");
    applyMeta("pdf");
  };

  const handleButton = (key: string) => {
    if (key === "review" && !selectedRow) {
      setActiveKey("worklist");
      applyMeta("worklist");
      return;
    }
    if (key === "pdf") {
      openPdf(selectedRow);
      return;
    }
    setActiveKey(key);
    applyMeta(key);
  };

  const handleClose = () => {
    setActiveKey("worklist");
    setPageTitle(approvalsExceptionsGridMeta.title);
    setPageSubtitle(approvalsExceptionsGridMeta.subtitle);
  };

  const handleTitleChange = (t: string, s: string) => {
    setPageTitle(t || approvalsExceptionsGridMeta.title);
    setPageSubtitle(s || approvalsExceptionsGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[44px]")}>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-muted-foreground" />
            <div className="flex flex-col gap-0.5">
              <h1 className="text-sm font-semibold">{pageTitle}</h1>
              {pageSubtitle && <p className="text-xs text-muted-foreground">{pageSubtitle}</p>}
            </div>
          </div>

          <div
            className="
              flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={handleButton} />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "worklist" && (
          <ApprovalsExceptionsGrid
            selectedRow={selectedRow}
            onOpen={openReview}
            onViewPdf={openPdf}
            onSelect={setSelectedRow}
          />
        )}

        {activeKey === "review" && selectedRow && (
          <ApprovalsExceptionsForm
            row={selectedRow}
            onClose={handleClose}
            onViewPdf={() => openPdf(selectedRow)}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "pdf" && <ApprovalsExceptionsPDF row={pdfRow} onClose={() => setActiveKey("review")} />}
      </div>
    </div>
  );
}
