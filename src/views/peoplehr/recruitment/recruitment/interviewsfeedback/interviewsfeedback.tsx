// peoplehr/recruitment/recruitment/interviewsfeedback/InterviewsFeedback.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { MessageSquareText, SquarePlus, FileText } from "lucide-react";

import InterviewsFeedbackGrid, { interviewsFeedbackGridMeta } from "./forms/InterviewsFeedbackGrid";
import InterviewFeedbackForm from "./forms/InterviewFeedbackForm";
import InterviewsFeedbackPDF from "./forms/InterviewsFeedbackPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "feedbacks", label: "Interview Feedback", icon: MessageSquareText },
  { key: "newfeedback", label: "New Feedback", icon: SquarePlus },
  { key: "feedbackpdf", label: "Feedback Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  feedbacks: null,
  newfeedback: InterviewFeedbackForm as FormComp,
  feedbackpdf: InterviewsFeedbackPDF as FormComp,
};

export default function InterviewsFeedback() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("feedbacks");
  const [pageTitle, setPageTitle] = useState<string>(interviewsFeedbackGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(interviewsFeedbackGridMeta.subtitle);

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
      setPageTitle(interviewsFeedbackGridMeta.title);
      setPageSubtitle(interviewsFeedbackGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(interviewsFeedbackGridMeta.title);
      setPageSubtitle(interviewsFeedbackGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || interviewsFeedbackGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "feedbacks") {
      setPageTitle(interviewsFeedbackGridMeta.title);
      setPageSubtitle(interviewsFeedbackGridMeta.subtitle);
      return;
    }

    if (key === "newfeedback") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newfeedback");
      return;
    }

    if (key === "feedbackpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("feedbackpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("feedbackpdf");
      applyFormMeta("feedbackpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newfeedback");
      applyFormMeta("newfeedback");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newfeedback");
      applyFormMeta("newfeedback");
      return;
    }

    if (action === "delete") {
      const code = (row.feedbackCode as string) || (row.candidateName as string) || "";

      showConfirmToast({
        title: "Delete Feedback?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this feedback? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: backend
            toast.success("Feedback deleted.");
          } catch (err) {
            console.error("Delete feedback error", err);
            toast.error("Failed to delete feedback.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || interviewsFeedbackGridMeta.title);
    setPageSubtitle(subtitle || interviewsFeedbackGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("feedbacks");
    setPageTitle(interviewsFeedbackGridMeta.title);
    setPageSubtitle(interviewsFeedbackGridMeta.subtitle);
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
        {activeKey === "feedbacks" && (
          <InterviewsFeedbackGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newfeedback" && (
          <InterviewFeedbackForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "feedbackpdf" && <InterviewsFeedbackPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
