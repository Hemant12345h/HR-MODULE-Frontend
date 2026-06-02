"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { UsersRound, SquarePlus, GitMerge, CalendarClock, FileText, Users } from "lucide-react";

import ShiftAssignmentsGrid, { shiftAssignmentsGridMeta } from "./forms/ShiftAssignmentsGrid";
import ShiftAssignmentForm, { shiftAssignmentFormMeta } from "./forms/ShiftAssignmentForm";
import ShiftAssignmentsByTeam, { shiftAssignmentsByTeamMeta } from "./forms/ShiftAssignmentsByTeam";
import ShiftAssignmentsByShift, { shiftAssignmentsByShiftMeta } from "./forms/ShiftAssignmentsByShift";
import ShiftAssignmentInfoDrawer from "./forms/ShiftAssignmentInfoDrawer";
import ShiftAssignmentsListPDF from "./forms/ShiftAssignmentsListPDF";

// ✅ Team Membership
import TeamMembershipGrid, { teamMembershipGridMeta } from "./forms/TeamMembershipGrid";
import TeamMembershipForm, { teamMembershipFormMeta } from "./forms/TeamMembershipForm";

const buttons = [
  { key: "assignments", label: "Assignments", icon: GitMerge },
  { key: "new", label: "Assign Shift", icon: SquarePlus },
  { key: "members", label: "Team Members", icon: Users },
  { key: "byteam", label: "By Team", icon: UsersRound },
  { key: "byshift", label: "By Shift", icon: CalendarClock },
  { key: "pdf", label: "Assignments PDF", icon: FileText },
];

type Key = "assignments" | "new" | "members" | "byteam" | "byshift";

export default function ShiftManagement() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<Key>("assignments");
  const [pageTitle, setPageTitle] = useState<string>(shiftAssignmentsGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(shiftAssignmentsGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [formCtx, setFormCtx] = useState<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  // ✅ team membership form in drawer
  const [openMemberForm, setOpenMemberForm] = useState(false);
  const [memberCtx, setMemberCtx] = useState<{ action: string; row: RowData | null }>({
    action: "edit",
    row: null,
  });

  // ✅ where to return after closing member form
  const [memberReturnKey, setMemberReturnKey] = useState<"assignments" | "members">("members");

  const [infoOpen, setInfoOpen] = useState(false);
  const [infoRow, setInfoRow] = useState<RowData | null>(null);

  const [listRows, setListRows] = useState<RowData[]>([]);
  const [listLabel, setListLabel] = useState<string>("All");
  const [openListPdf, setOpenListPdf] = useState(false);

  const applyMeta = (key: Key | "assignments" | "members") => {
    if (key === "assignments") {
      setPageTitle(shiftAssignmentsGridMeta.title);
      setPageSubtitle(shiftAssignmentsGridMeta.subtitle);
      return;
    }
    if (key === "new") {
      setPageTitle(shiftAssignmentFormMeta.title);
      setPageSubtitle(shiftAssignmentFormMeta.subtitle);
      return;
    }
    if (key === "members") {
      setPageTitle(teamMembershipGridMeta.title);
      setPageSubtitle(teamMembershipGridMeta.subtitle);
      return;
    }
    if (key === "byteam") {
      setPageTitle(shiftAssignmentsByTeamMeta.title);
      setPageSubtitle(shiftAssignmentsByTeamMeta.subtitle);
      return;
    }
    if (key === "byshift") {
      setPageTitle(shiftAssignmentsByShiftMeta.title);
      setPageSubtitle(shiftAssignmentsByShiftMeta.subtitle);
      return;
    }
  };

  const closeMemberForm = () => {
    setOpenMemberForm(false);
    setActiveKey(memberReturnKey);
    applyMeta(memberReturnKey);
  };

  const handleButtonClick = (key: string) => {
    if (key === "pdf") {
      setOpenListPdf(true);
      return;
    }

    const k = key as Key;
    setActiveKey(k);
    applyMeta(k);

    if (k === "new") setFormCtx({ action: "new", row: null });
  };

  // Assignments grid actions
  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    // ✅ from assignment card -> open members drawer, but keep Assignments screen
    if (action === "members") {
      setMemberCtx({ action: "edit", row });
      setMemberReturnKey("assignments"); // ✅ return back to assignments
      setOpenMemberForm(true);
      return;
    }

    if (action === "info") {
      setInfoRow(row);
      setInfoOpen(true);
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyMeta("new");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("new");
      applyMeta("new");
      return;
    }
  };

  // Team membership grid actions (members tab)
  const handleMemberAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "new") {
      setMemberCtx({ action: "new", row: null });
      setMemberReturnKey("members"); // ✅ return back to members grid
      setOpenMemberForm(true);
      return;
    }

    if (action === "edit" || action === "clone") {
      setMemberCtx({ action, row });
      setMemberReturnKey("members"); // ✅ return back to members grid
      setOpenMemberForm(true);
      return;
    }

    if (action === "info") {
      setInfoRow(row);
      setInfoOpen(true);
      return;
    }
  };

  const onCloseForm = () => {
    setActiveKey("assignments");
    applyMeta("assignments");
  };

  const headerButtons = useMemo(() => buttons, []);

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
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

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "assignments" && (
          <ShiftAssignmentsGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
            onListContextChange={(rows: RowData[], label: string) => {
              setListRows(rows);
              setListLabel(label);
            }}
            onRequestListPdf={(rows: RowData[], label: string) => {
              setListRows(rows);
              setListLabel(label);
              setOpenListPdf(true);
            }}
          />
        )}

        {activeKey === "new" && (
          <ShiftAssignmentForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={onCloseForm}
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || shiftAssignmentFormMeta.title);
              setPageSubtitle(s || shiftAssignmentFormMeta.subtitle);
            }}
          />
        )}

        {activeKey === "members" && <TeamMembershipGrid onRowAction={handleMemberAction} selectedRow={selectedRow} />}

        {activeKey === "byteam" && <ShiftAssignmentsByTeam onRowAction={handleRowAction} />}
        {activeKey === "byshift" && <ShiftAssignmentsByShift onRowAction={handleRowAction} />}
      </div>

      {/* ✅ Team Membership Drawer */}
      <SmartDrawer
        open={openMemberForm}
        onOpenChange={(v) => {
          if (!v) closeMemberForm();
          else setOpenMemberForm(true);
        }}
        title={teamMembershipFormMeta.title}
        subtitle={teamMembershipFormMeta.subtitle}
        width={1100}
      >
        <TeamMembershipForm
          action={memberCtx.action}
          row={memberCtx.row}
          onClose={closeMemberForm}
          onTitleChange={(t: string, s: string) => {
            setPageTitle(t || teamMembershipFormMeta.title);
            setPageSubtitle(s || teamMembershipFormMeta.subtitle);
          }}
        />
      </SmartDrawer>

      {/* PDF Drawer */}
      <SmartDrawer
        open={openListPdf}
        onOpenChange={setOpenListPdf}
        title="Shift Assignments PDF"
        subtitle={`Filter: ${listLabel} • Records: ${listRows.length}`}
        width={1100}
      >
        <ShiftAssignmentsListPDF
          title={`Shift_Assignments_${listLabel}`}
          rows={listRows}
          filterLabel={listLabel}
          onClose={() => setOpenListPdf(false)}
        />
      </SmartDrawer>

      <ShiftAssignmentInfoDrawer open={infoOpen} onOpenChange={setInfoOpen} row={infoRow} />
    </div>
  );
}
