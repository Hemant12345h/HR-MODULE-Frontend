"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";

import ButtonGroup from "@/compos/other/ButtonGroup";
import AnimatedMenuButton from "@/compos/other/AnimatedMenuButton";
import SmartDrawer from "@/compos/other/SmartDrawer";
import MobileActionsSidebar from "@/compos/other/MobileActionsSidebar";

import { Clock, ClipboardCheck, Sigma, BarChart3, FileText } from "lucide-react";

import { useDrawer } from "@/hooks/useDrawer";
import { useTabbedPageMeta } from "@/hooks/useTabbedPageMeta";

import OTRequestsGrid, { otRequestsMeta } from "./forms/OTRequestsGrid";
import OTRequestForm, { otRequestFormMeta } from "./forms/OTRequestForm";

import OTApprovalsGrid, { otApprovalsMeta } from "./forms/OTApprovalsGrid";
import OTApprovalDrawer, { otApprovalDrawerMeta } from "./forms/OTApprovalDrawer";

import OTCalculationView, { otCalcMeta } from "./forms/OTCalculationView";
import OTSummaryExport, { otSummaryMeta } from "./forms/OTSummaryExport";

import OvertimePdf from "./forms/OvertimePdf";

const buttons = [
  { key: "requests", label: "OT Requests", icon: Clock },
  { key: "approvals", label: "OT Approvals", icon: ClipboardCheck },
  { key: "calc", label: "OT Calculation", icon: Sigma },
  { key: "summary", label: "OT Summary", icon: BarChart3 },
  { key: "pdf", label: "OT PDF", icon: FileText },
];

type Key = "requests" | "approvals" | "calc" | "summary";

export default function OvertimeManagement() {
  const { theme } = useAppTheme();

  // tab meta (single source)
  const tab = useTabbedPageMeta<Key>({
    initialKey: "requests",
    metasByKey: {
      requests: otRequestsMeta,
      approvals: otApprovalsMeta,
      calc: otCalcMeta,
      summary: otSummaryMeta,
    },
  });

  const headerButtons = useMemo(() => buttons, []);
  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  // mobile actions sidebar
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // drawers
  const req = useDrawer<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const appr = useDrawer<RowData | null>(null);

  const pdf = useDrawer<{ rows: RowData[]; label: string }>({
    rows: [],
    label: "",
  });

  const handleButtonClick = (key: string) => {
    if (key === "pdf") {
      pdf.show({ rows: pdf.payload.rows, label: pdf.payload.label });
      return;
    }
    tab.applyKey(key as Key);
  };

  const closeReq = () => {
    req.hide();
    tab.applyKey(tab.activeKey);
  };

  const closeAppr = () => {
    appr.hide();
    tab.applyKey(tab.activeKey);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      {/* Mobile menu sidebar */}
      <MobileActionsSidebar
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        headerTitle="Menu"
        headerSubtitle="Overtime Management"
      >
        <ButtonGroup
          buttons={headerButtons}
          activeKey={tab.activeKey}
          orientation="col"
          onAction={(k) => {
            setMobileMenuOpen(false);
            handleButtonClick(k);
          }}
        />
      </MobileActionsSidebar>

      {/* Header */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex flex-col gap-1",
            "md:flex-row md:items-center md:justify-between md:h-[44px]"
          )}
        >
          <div className="flex items-start gap-2">
            <div className="md:hidden">
              <AnimatedMenuButton
                open={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
              />
            </div>

            <div className="flex flex-col gap-0.5">
              <h1 className="text-sm font-semibold">{tab.meta.title}</h1>
              {tab.meta.subtitle ? (
                <p className="text-xs text-muted-foreground">{tab.meta.subtitle}</p>
              ) : null}
            </div>
          </div>

          {/* Desktop button group */}
          <div
            className="
              hidden md:flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup
              buttons={headerButtons}
              activeKey={tab.activeKey}
              onAction={(k) => handleButtonClick(k)}
            />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-auto">
        {tab.activeKey === "requests" && (
          <OTRequestsGrid
            selectedRow={selectedRow}
            onRowAction={(action, row) => {
              setSelectedRow(row);

              if (action === "new") {
                req.show({ action: "new", row: null });
                tab.setMeta(otRequestFormMeta.title, otRequestFormMeta.subtitle);
                return;
              }

              if (action === "edit" || action === "clone") {
                req.show({ action, row });
                tab.setMeta(
                  action === "clone" ? "Clone OT Request" : "Edit OT Request",
                  "Update date/time/reason and save."
                );
                return;
              }

              if (action === "pdf") {
                if (!row) return;
                pdf.setPayload({
                  rows: [row],
                  label: `Single: ${(row as any).requestNo || (row as any).id || ""}`,
                });
                pdf.show();
                return;
              }
            }}
            onRequestPdf={(rows, label) => {
              pdf.setPayload({ rows, label });
              pdf.show();
            }}
          />
        )}

        {tab.activeKey === "approvals" && (
          <OTApprovalsGrid
            selectedRow={selectedRow}
            onRowAction={(action, row) => {
              setSelectedRow(row);

              if (action === "open") {
                appr.show(row ?? null);
                tab.setMeta(otApprovalDrawerMeta.title, otApprovalDrawerMeta.subtitle);
                return;
              }
            }}
          />
        )}

        {tab.activeKey === "calc" && (
          <OTCalculationView
            onOpenRow={(row) => setSelectedRow(row)}
            onRequestPdf={(rows, label) => {
              pdf.setPayload({ rows, label });
              pdf.show();
            }}
          />
        )}

        {tab.activeKey === "summary" && (
          <OTSummaryExport
            onRequestPdf={(rows, label) => {
              pdf.setPayload({ rows, label });
              pdf.show();
            }}
          />
        )}
      </div>

      {/* Request Drawer */}
      <SmartDrawer
        open={req.open}
        onOpenChange={(v) => (v ? req.show() : closeReq())}
        title={tab.meta.title}
        subtitle={tab.meta.subtitle}
      >
        <OTRequestForm action={req.payload.action} row={req.payload.row} onClose={closeReq} />
      </SmartDrawer>

      {/* Approval Drawer */}
      <SmartDrawer
        open={appr.open}
        onOpenChange={(v) => (v ? appr.show() : closeAppr())}
        title={tab.meta.title}
        subtitle={tab.meta.subtitle}
      >
        <OTApprovalDrawer row={appr.payload} onClose={closeAppr} />
      </SmartDrawer>

      {/* PDF Drawer */}
      <SmartDrawer
        open={pdf.open}
        onOpenChange={(v) => (v ? pdf.show() : pdf.hide())}
        title="Overtime PDF"
        subtitle={
          pdf.payload.label
            ? `Filter: ${pdf.payload.label} • Records: ${pdf.payload.rows.length}`
            : `Records: ${pdf.payload.rows.length}`
        }
      >
        <OvertimePdf
          rows={pdf.payload.rows}
          filterLabel={pdf.payload.label}
          onClose={() => pdf.hide()}
        />
      </SmartDrawer>
    </div>
  );
}
