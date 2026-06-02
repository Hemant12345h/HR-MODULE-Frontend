// peoplehr/organization/policies/performancecycles/PerformanceCycles.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { CalendarClock, SquarePlus, FileText } from "lucide-react";

import PerformanceCyclesGrid, { performanceCyclesGridMeta } from "./forms/PerformanceCyclesGrid";
import PerformanceCycleForm from "./forms/PerformanceCycleForm";
import PerformanceCyclesPDF from "./forms/PerformanceCyclesPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "cycles", label: "Performance Cycles", icon: CalendarClock },
  { key: "newcycle", label: "New Cycle", icon: SquarePlus },
  { key: "cyclepdf", label: "Cycle Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  cycles: null,
  newcycle: PerformanceCycleForm as FormComp,
  cyclepdf: PerformanceCyclesPDF as FormComp,
};

export default function PerformanceCycles() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("cycles");
  const [pageTitle, setPageTitle] = useState<string>(performanceCyclesGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(performanceCyclesGridMeta.subtitle);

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
      setPageTitle(performanceCyclesGridMeta.title);
      setPageSubtitle(performanceCyclesGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(performanceCyclesGridMeta.title);
      setPageSubtitle(performanceCyclesGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || performanceCyclesGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "cycles") {
      setPageTitle(performanceCyclesGridMeta.title);
      setPageSubtitle(performanceCyclesGridMeta.subtitle);
      return;
    }

    if (key === "newcycle") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newcycle");
      return;
    }

    if (key === "cyclepdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("cyclepdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("cyclepdf");
      applyFormMeta("cyclepdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newcycle");
      applyFormMeta("newcycle");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newcycle");
      applyFormMeta("newcycle");
      return;
    }

    if (action === "delete") {
      const code = (row.cycleCode as string) || (row.cycleName as string) || "";

      showConfirmToast({
        title: "Delete Performance Cycle?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this cycle? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Cycle deleted.");
          } catch (err) {
            console.error("Delete cycle error", err);
            toast.error("Failed to delete cycle.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || performanceCyclesGridMeta.title);
    setPageSubtitle(subtitle || performanceCyclesGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("cycles");
    setPageTitle(performanceCyclesGridMeta.title);
    setPageSubtitle(performanceCyclesGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      {/* HEADER */}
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

      {/* CONTENT */}
      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "cycles" && <PerformanceCyclesGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "newcycle" && (
          <PerformanceCycleForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "cyclepdf" && <PerformanceCyclesPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
