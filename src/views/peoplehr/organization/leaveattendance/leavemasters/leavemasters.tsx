// peoplehr/organization/leaveattendance/leavemasters/LeaveMasters.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { CalendarCheck2, SquarePlus, FileText } from "lucide-react";

import LeaveMastersGrid, { leaveMastersGridMeta } from "./forms/LeaveMastersGrid";
import LeaveMasterForm from "./forms/LeaveMasterForm";
import LeaveMastersPDF from "./forms/LeaveMastersPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

/* ---------- HEADER TABS ---------- */

const buttons = [
  { key: "leavemasters", label: "Leave Masters", icon: CalendarCheck2 },
  { key: "newleave", label: "New Leave Type", icon: SquarePlus },
  { key: "leavespdf", label: "Leave Policy Pdf", icon: FileText },
];

type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

const formMap: Record<string, FormComp | null> = {
  leavemasters: null,
  newleave: LeaveMasterForm as FormComp,
  leavespdf: LeaveMastersPDF as FormComp,
};

/* ---------- MAIN PAGE ---------- */

export default function LeaveMasters() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("leavemasters");

  const [pageTitle, setPageTitle] = useState<string>(leaveMastersGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(leaveMastersGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [leaveFormCtx, setLeaveFormCtx] = useState<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const [leavePdfCtx, setLeavePdfCtx] = useState<{ action: string; row: RowData | null }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(leaveMastersGridMeta.title);
      setPageSubtitle(leaveMastersGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(leaveMastersGridMeta.title);
      setPageSubtitle(leaveMastersGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || leaveMastersGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "leavemasters") {
      setPageTitle(leaveMastersGridMeta.title);
      setPageSubtitle(leaveMastersGridMeta.subtitle);
      return;
    }

    if (key === "newleave") {
      setLeaveFormCtx({ action: "new", row: null });
      applyFormMeta("newleave");
      return;
    }

    if (key === "leavespdf") {
      setLeavePdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("leavespdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setLeavePdfCtx({ action: "view", row });
      setActiveKey("leavespdf");
      applyFormMeta("leavespdf");
      return;
    }

    if (action === "edit") {
      setLeaveFormCtx({ action: "edit", row });
      setActiveKey("newleave");
      applyFormMeta("newleave");
      return;
    }

    if (action === "delete") {
      const code = (row.leaveCode as string) || (row.leaveName as string) || "";

      showConfirmToast({
        title: "Delete Leave Type?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this leave type? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Leave type deleted.");
          } catch (err) {
            console.error("Delete leave type error", err);
            toast.error("Failed to delete leave type.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || leaveMastersGridMeta.title);
    setPageSubtitle(subtitle || leaveMastersGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("leavemasters");
    setPageTitle(leaveMastersGridMeta.title);
    setPageSubtitle(leaveMastersGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      {/* HEADER */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex flex-col gap-1",
            "md:flex-row md:items-center md:justify-between md:h-[44px] md:py-0"
          )}
        >
          {/* Title */}
          <div className="flex flex-col gap-0.5">
            <h1 className="text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle && (
              <p className="text-xs text-muted-foreground">{pageSubtitle}</p>
            )}
          </div>

          {/* Tabs */}
          <div
            className="
              flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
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
        {activeKey === "leavemasters" && (
          <LeaveMastersGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newleave" && (
          <LeaveMasterForm
            action={leaveFormCtx.action}
            row={leaveFormCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "leavespdf" && (
          <LeaveMastersPDF row={leavePdfCtx.row} onClose={handleCloseForm} />
        )}
      </div>
    </div>
  );
}
