"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { CalendarClock, Repeat2, ArrowRightLeft, History, FileText, SquarePlus } from "lucide-react";

import RosterPlannerGrid, { rosterPlannerMeta } from "./forms/RosterPlannerGrid";
import RosterBuildForm, { rosterBuildFormMeta } from "./forms/RosterBuildForm";
import RosterPlanInfoDrawer from "./forms/RosterPlanInfoDrawer";
import WeekoffRotationApply, { weekoffRotationMeta } from "./forms/WeekoffRotationApply";
import RosterReplacementsGrid, { rosterReplacementsMeta } from "./forms/RosterReplacementsGrid";
import RosterReplacementForm, { rosterReplacementFormMeta } from "./forms/RosterReplacementForm";
import RosterPublishHistory, { rosterPublishHistoryMeta } from "./forms/RosterPublishHistory";
import RosterPlansPdf from "./forms/RosterPlansPdf";

const buttons = [
  { key: "planner", label: "Roster Planner", icon: CalendarClock },
  { key: "build", label: "Build Roster", icon: SquarePlus },
  { key: "patterns", label: "Week-off Rotation", icon: Repeat2 },
  { key: "replacements", label: "Replacements", icon: ArrowRightLeft },
  { key: "history", label: "Publish History", icon: History },
  { key: "pdf", label: "Roster PDF", icon: FileText },
];

type Key = "planner" | "patterns" | "replacements" | "history";

function metaFor(k: Key) {
  if (k === "planner") return rosterPlannerMeta;
  if (k === "patterns") return weekoffRotationMeta;
  if (k === "replacements") return rosterReplacementsMeta;
  return rosterPublishHistoryMeta;
}

export default function RostersScheduling() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<Key>("planner");
  const [pageTitle, setPageTitle] = useState(metaFor("planner").title);
  const [pageSubtitle, setPageSubtitle] = useState(metaFor("planner").subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  // Build roster form (drawer)
  const [openBuild, setOpenBuild] = useState(false);
  const [buildCtx, setBuildCtx] = useState<{ action: string; row: RowData | null }>({ action: "new", row: null });

  // Replacement form (drawer)
  const [openReplacement, setOpenReplacement] = useState(false);
  const [repCtx, setRepCtx] = useState<{ action: string; row: RowData | null }>({ action: "new", row: null });

  // Info drawer
  const [openInfo, setOpenInfo] = useState(false);

  // PDF drawer
  const [openPdf, setOpenPdf] = useState(false);
  const [pdfRows, setPdfRows] = useState<RowData[]>([]);
  const [pdfLabel, setPdfLabel] = useState<string>("");

  const headerButtons = useMemo(() => buttons, []);

  const applyMeta = (k: Key) => {
    const m = metaFor(k);
    setPageTitle(m.title);
    setPageSubtitle(m.subtitle);
  };

  const handleButtonClick = (key: string) => {
    if (key === "pdf") {
      setOpenPdf(true);
      return;
    }

    if (key === "build") {
      setBuildCtx({ action: "new", row: null });
      setPageTitle(rosterBuildFormMeta.title);
      setPageSubtitle(rosterBuildFormMeta.subtitle);
      setOpenBuild(true);
      return;
    }

    const k = key as Key;
    setActiveKey(k);
    applyMeta(k);
  };

  const closeBuild = () => {
    setOpenBuild(false);
    applyMeta(activeKey);
  };

  const closeReplacement = () => {
    setOpenReplacement(false);
    applyMeta(activeKey);
  };

  const handlePlanAction = (action: string, row: RowData | null) => {
    setSelectedRow(row);

    if (action === "new") {
      setBuildCtx({ action: "new", row: null });
      setOpenBuild(true);
      setPageTitle("Build Roster");
      setPageSubtitle("Create a roster for a team or employee for a period.");
      return;
    }

    if (action === "edit" || action === "clone") {
      setBuildCtx({ action, row });
      setOpenBuild(true);
      setPageTitle(action === "clone" ? "Clone Roster" : "Edit Roster");
      setPageSubtitle("Update period / target / template, then save.");
      return;
    }

    if (action === "info") {
      setOpenInfo(true);
      return;
    }
  };

  const handleReplacementAction = (action: string, row: RowData | null) => {
    setSelectedRow(row);

    if (action === "new") {
      setRepCtx({ action: "new", row: null });
      setOpenReplacement(true);
      setPageTitle(rosterReplacementFormMeta.title);
      setPageSubtitle(rosterReplacementFormMeta.subtitle);
      return;
    }

    if (action === "edit" || action === "clone") {
      setRepCtx({ action, row });
      setOpenReplacement(true);
      setPageTitle(action === "clone" ? "Clone Replacement" : "Edit Replacement");
      setPageSubtitle("Update coverage period / employees / reason.");
      return;
    }

    if (action === "info") {
      setOpenInfo(true);
      return;
    }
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
        {activeKey === "planner" && (
          <RosterPlannerGrid
            selectedRow={selectedRow}
            onRowAction={handlePlanAction}
            onRequestListPdf={(rows, label) => {
              setPdfRows(rows);
              setPdfLabel(label);
              setOpenPdf(true);
            }}
          />
        )}

        {activeKey === "patterns" && <WeekoffRotationApply />}

        {activeKey === "replacements" && (
          <RosterReplacementsGrid
            selectedRow={selectedRow}
            onRowAction={handleReplacementAction}
          />
        )}

        {activeKey === "history" && <RosterPublishHistory onRowAction={handlePlanAction} />}
      </div>

      {/* Build Drawer */}
      <SmartDrawer open={openBuild} onOpenChange={setOpenBuild} title={pageTitle} subtitle={pageSubtitle}>
        <RosterBuildForm
          action={buildCtx.action}
          row={buildCtx.row}
          onClose={closeBuild}
          onTitleChange={(t, s) => {
            setPageTitle(t || rosterBuildFormMeta.title);
            setPageSubtitle(s || rosterBuildFormMeta.subtitle);
          }}
        />
      </SmartDrawer>

      {/* Replacement Drawer */}
      <SmartDrawer open={openReplacement} onOpenChange={setOpenReplacement} title={pageTitle} subtitle={pageSubtitle}>
        <RosterReplacementForm
          action={repCtx.action}
          row={repCtx.row}
          onClose={closeReplacement}
          onTitleChange={(t, s) => {
            setPageTitle(t || rosterReplacementFormMeta.title);
            setPageSubtitle(s || rosterReplacementFormMeta.subtitle);
          }}
        />
      </SmartDrawer>

      {/* Info Drawer */}
      <RosterPlanInfoDrawer open={openInfo} onOpenChange={setOpenInfo} row={selectedRow} />

      {/* PDF Drawer */}
      <SmartDrawer
        open={openPdf}
        onOpenChange={setOpenPdf}
        title="Roster PDF"
        subtitle={pdfLabel ? `Filter: ${pdfLabel} • Records: ${pdfRows.length}` : `Records: ${pdfRows.length}`}
      >
        <RosterPlansPdf rows={pdfRows} filterLabel={pdfLabel} onClose={() => setOpenPdf(false)} />
      </SmartDrawer>
    </div>
  );
}
