// peoplehr/recruitment/recruitment/jobrequisitions/JobRequisitions.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { BriefcaseBusiness, SquarePlus, FileText } from "lucide-react";

import JobRequisitionsGrid, { jobRequisitionsGridMeta } from "./forms/JobRequisitionsGrid";
import JobRequisitionForm from "./forms/JobRequisitionForm";
import JobRequisitionsPDF from "./forms/JobRequisitionsPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "requisitions", label: "Job Requisitions", icon: BriefcaseBusiness },
  { key: "newreq", label: "New Requisition", icon: SquarePlus },
  { key: "reqpdf", label: "Requisition Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  requisitions: null,
  newreq: JobRequisitionForm as FormComp,
  reqpdf: JobRequisitionsPDF as FormComp,
};

export default function JobRequisitions() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("requisitions");
  const [pageTitle, setPageTitle] = useState<string>(jobRequisitionsGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(jobRequisitionsGridMeta.subtitle);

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
      setPageTitle(jobRequisitionsGridMeta.title);
      setPageSubtitle(jobRequisitionsGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(jobRequisitionsGridMeta.title);
      setPageSubtitle(jobRequisitionsGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || jobRequisitionsGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "requisitions") {
      setPageTitle(jobRequisitionsGridMeta.title);
      setPageSubtitle(jobRequisitionsGridMeta.subtitle);
      return;
    }

    if (key === "newreq") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newreq");
      return;
    }

    if (key === "reqpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("reqpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("reqpdf");
      applyFormMeta("reqpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newreq");
      applyFormMeta("newreq");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newreq");
      applyFormMeta("newreq");
      return;
    }

    if (action === "delete") {
      const code = (row.reqCode as string) || (row.reqTitle as string) || "";

      showConfirmToast({
        title: "Delete Job Requisition?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this requisition? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Requisition deleted.");
          } catch (err) {
            console.error("Delete requisition error", err);
            toast.error("Failed to delete requisition.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || jobRequisitionsGridMeta.title);
    setPageSubtitle(subtitle || jobRequisitionsGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("requisitions");
    setPageTitle(jobRequisitionsGridMeta.title);
    setPageSubtitle(jobRequisitionsGridMeta.subtitle);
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
        {activeKey === "requisitions" && (
          <JobRequisitionsGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newreq" && (
          <JobRequisitionForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "reqpdf" && <JobRequisitionsPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
