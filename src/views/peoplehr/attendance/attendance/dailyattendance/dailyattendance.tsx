"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { CalendarDays, AlertTriangle, Fingerprint, MapPin, FileText } from "lucide-react";

import DailyAttendanceGrid, { dailyAttendanceMeta } from "./forms/DailyAttendanceGrid";
import DailyExceptionsGrid, { dailyExceptionsMeta } from "./forms/DailyExceptionsGrid";
import BiometricImportStatus, { biometricMeta } from "./forms/BiometricImportStatus";
import GeoAttendanceView, { geoMeta } from "./forms/GeoAttendanceView";

import DailyTimelineDrawer from "./forms/DailyTimelineDrawer";
import SupervisorMarkDrawer, { supervisorMarkMeta } from "./forms/SupervisorMarkDrawer";
import DailyAttendancePdf from "./forms/DailyAttendancePdf";

const buttons = [
  { key: "daily", label: "Daily View", icon: CalendarDays },
  { key: "exceptions", label: "Exceptions", icon: AlertTriangle },
  { key: "biometric", label: "Biometric", icon: Fingerprint },
  { key: "geo", label: "Geo Attendance", icon: MapPin },
  { key: "pdf", label: "Daily PDF", icon: FileText },
];

type Key = "daily" | "exceptions" | "biometric" | "geo";

export default function DailyAttendance() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<Key>("daily");
  const [pageTitle, setPageTitle] = useState(dailyAttendanceMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState(dailyAttendanceMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  // Timeline drawer
  const [openTimeline, setOpenTimeline] = useState(false);

  // Supervisor mark drawer
  const [openMark, setOpenMark] = useState(false);
  const [markCtx, setMarkCtx] = useState<{ action: string; row: RowData | null }>({ action: "mark", row: null });

  // PDF drawer
  const [openPdf, setOpenPdf] = useState(false);
  const [pdfRows, setPdfRows] = useState<RowData[]>([]);
  const [pdfLabel, setPdfLabel] = useState<string>("");

  const headerButtons = useMemo(() => buttons, []);

  const applyMeta = (k: Key) => {
    if (k === "daily") {
      setPageTitle(dailyAttendanceMeta.title);
      setPageSubtitle(dailyAttendanceMeta.subtitle);
      return;
    }
    if (k === "exceptions") {
      setPageTitle(dailyExceptionsMeta.title);
      setPageSubtitle(dailyExceptionsMeta.subtitle);
      return;
    }
    if (k === "biometric") {
      setPageTitle(biometricMeta.title);
      setPageSubtitle(biometricMeta.subtitle);
      return;
    }
    if (k === "geo") {
      setPageTitle(geoMeta.title);
      setPageSubtitle(geoMeta.subtitle);
      return;
    }
  };

  const handleButtonClick = (key: string) => {
    if (key === "pdf") {
      setOpenPdf(true);
      return;
    }

    const k = key as Key;
    setActiveKey(k);
    applyMeta(k);
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "timeline") {
      setOpenTimeline(true);
      return;
    }

    if (action === "mark" || action === "remark") {
      setMarkCtx({ action, row });
      setOpenMark(true);
      setPageTitle(supervisorMarkMeta.title);
      setPageSubtitle(supervisorMarkMeta.subtitle);
      return;
    }
  };

  const closeMark = () => {
    setOpenMark(false);
    applyMeta(activeKey);
  };

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none" data-theme={theme}>
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[44px]")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div
            className="
              flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup buttons={headerButtons} activeKey={activeKey} onAction={(k) => handleButtonClick(k)} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {activeKey === "daily" && (
          <DailyAttendanceGrid
            selectedRow={selectedRow}
            onRowAction={handleRowAction}
            onRequestPdf={(rows, label) => {
              setPdfRows(rows);
              setPdfLabel(label);
              setOpenPdf(true);
            }}
          />
        )}

        {activeKey === "exceptions" && (
          <DailyExceptionsGrid selectedRow={selectedRow} onRowAction={handleRowAction} />
        )}

        {activeKey === "biometric" && (
          <BiometricImportStatus onOpenException={(row) => handleRowAction("timeline", row)} />
        )}

        {activeKey === "geo" && (
          <GeoAttendanceView onOpenTimeline={(row) => handleRowAction("timeline", row)} />
        )}
      </div>

      {/* Timeline Drawer */}
      <DailyTimelineDrawer open={openTimeline} onOpenChange={setOpenTimeline} row={selectedRow} />

      {/* Supervisor Mark Drawer */}
      <SmartDrawer open={openMark} onOpenChange={setOpenMark} title={pageTitle} subtitle={pageSubtitle}>
        <SupervisorMarkDrawer action={markCtx.action} row={markCtx.row} onClose={closeMark} />
      </SmartDrawer>

      {/* PDF Drawer */}
      <SmartDrawer
        open={openPdf}
        onOpenChange={setOpenPdf}
        title="Daily Attendance PDF"
        subtitle={pdfLabel ? `Filter: ${pdfLabel} • Records: ${pdfRows.length}` : `Records: ${pdfRows.length}`}
      >
        <DailyAttendancePdf rows={pdfRows} filterLabel={pdfLabel} onClose={() => setOpenPdf(false)} />
      </SmartDrawer>
    </div>
  );
}
