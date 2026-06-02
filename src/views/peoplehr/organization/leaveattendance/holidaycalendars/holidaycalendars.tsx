// peoplehr/organization/leaveattendance/holidaycalendars/HolidayCalendars.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { CalendarDays, SquarePlus, FileText } from "lucide-react";

import HolidayCalendarsGrid, { holidayCalendarsGridMeta } from "./forms/HolidayCalendarsGrid";
import HolidayCalendarForm from "./forms/HolidayCalendarForm";
import HolidayCalendarsPDF from "./forms/HolidayCalendarsPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "holidaycalendars", label: "Holiday Calendars", icon: CalendarDays },
  { key: "newcalendar", label: "New Calendar", icon: SquarePlus },
  { key: "holidaypdf", label: "Holiday Pdf", icon: FileText },
];

type FormComp = React.FC<any> & {
  formMeta?: { title: string; subtitle?: string };
};

const formMap: Record<string, FormComp | null> = {
  holidaycalendars: null,
  newcalendar: HolidayCalendarForm as FormComp,
  holidaypdf: HolidayCalendarsPDF as FormComp,
};

export default function HolidayCalendars() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("holidaycalendars");

  const [pageTitle, setPageTitle] = useState<string>(holidayCalendarsGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(holidayCalendarsGridMeta.subtitle);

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
      setPageTitle(holidayCalendarsGridMeta.title);
      setPageSubtitle(holidayCalendarsGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(holidayCalendarsGridMeta.title);
      setPageSubtitle(holidayCalendarsGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || holidayCalendarsGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "holidaycalendars") {
      setPageTitle(holidayCalendarsGridMeta.title);
      setPageSubtitle(holidayCalendarsGridMeta.subtitle);
      return;
    }

    if (key === "newcalendar") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newcalendar");
      return;
    }

    if (key === "holidaypdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("holidaypdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("holidaypdf");
      applyFormMeta("holidaypdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newcalendar");
      applyFormMeta("newcalendar");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newcalendar");
      applyFormMeta("newcalendar");
      return;
    }

    if (action === "delete") {
      const code = (row.calendarCode as string) || (row.calendarName as string) || "";
      showConfirmToast({
        title: "Delete Holiday Calendar?",
        message: code
          ? `Are you sure you want to delete ${code}? This will remove holidays mapping for linked units/shifts.`
          : "Are you sure you want to delete this calendar?",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Holiday calendar deleted.");
          } catch (err) {
            console.error("Delete holiday calendar error", err);
            toast.error("Failed to delete holiday calendar.");
          }
        },
      });
      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || holidayCalendarsGridMeta.title);
    setPageSubtitle(subtitle || holidayCalendarsGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("holidaycalendars");
    setPageTitle(holidayCalendarsGridMeta.title);
    setPageSubtitle(holidayCalendarsGridMeta.subtitle);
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
        {activeKey === "holidaycalendars" && (
          <HolidayCalendarsGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newcalendar" && (
          <HolidayCalendarForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "holidaypdf" && <HolidayCalendarsPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
