"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { Button } from "@/components/ui/button";
import {
  UserPlus,
  FileText,
  BadgeCheck,
  ClipboardList,
  Megaphone,
  CalendarClock,
  Building2,
} from "lucide-react";

type ActionItem = {
  key: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  tags: string[];
  steps: string[];
};

function Tile({
  a,
  onOpen,
}: {
  a: ActionItem;
  onOpen: (a: ActionItem) => void;
}) {
  const Icon = a.icon;
  return (
    <button
      type="button"
      onClick={() => onOpen(a)}
      className="border bg-[hsl(var(--card))] p-3 text-left hover:border-[hsl(var(--primary))] transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold">{a.title}</div>
          <div className="text-[12px] text-muted-foreground mt-1">{a.subtitle}</div>
          <div className="flex flex-wrap gap-2 mt-2">
            {a.tags.map((t) => (
              <span key={t} className="border px-2 py-1 text-[12px] text-muted-foreground">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="border px-2 py-2 bg-[hsl(var(--background))]">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </button>
  );
}

export default function PeopleHRQuickActionsDashboard() {
  const actions: ActionItem[] = useMemo(
    () => [
      {
        key: "create-offer",
        title: "Create Offer",
        subtitle: "Generate offer letter + approvals",
        icon: FileText,
        tags: ["Recruitment", "Docs"],
        steps: ["Pick candidate", "Choose template", "Fill salary/grade", "Run approvals", "Send PDF"],
      },
      {
        key: "start-onboarding",
        title: "Start Onboarding",
        subtitle: "Kick off joining checklist and document collection",
        icon: UserPlus,
        tags: ["Onboarding", "Checklist"],
        steps: ["Select candidate", "Assign joining date", "Generate checklist", "Collect docs", "Confirm joining"],
      },
      {
        key: "attendance-exception",
        title: "Attendance Exception",
        subtitle: "Late/absent correction workflow",
        icon: CalendarClock,
        tags: ["Attendance", "Workflow"],
        steps: ["Select employee", "Pick date", "Reason + evidence", "Manager approval", "Finalize correction"],
      },
      {
        key: "payroll-readiness",
        title: "Payroll Readiness Check",
        subtitle: "Validate inputs before payroll run",
        icon: BadgeCheck,
        tags: ["Payroll", "Controls"],
        steps: ["Run validation", "Fix missing inputs", "Lock sheet", "Approvals", "Mark ready"],
      },
      {
        key: "policy-announce",
        title: "Publish Announcement",
        subtitle: "HR communication to employees",
        icon: Megaphone,
        tags: ["Comms", "Policy"],
        steps: ["Write message", "Audience filter", "Attach docs", "Schedule/publish", "Track reads"],
      },
      {
        key: "org-change",
        title: "Org / Unit Update",
        subtitle: "Add/update business unit or department",
        icon: Building2,
        tags: ["Org", "Master"],
        steps: ["Create/modify unit", "Assign managers", "Map cost centers", "Notify HRBP", "Publish structure"],
      },
      {
        key: "bulk-actions",
        title: "Bulk Actions",
        subtitle: "Mass update / reminders / exports",
        icon: ClipboardList,
        tags: ["Bulk", "Ops"],
        steps: ["Choose category", "Upload/select list", "Preview changes", "Confirm", "Export report"],
      },
    ],
    []
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [picked, setPicked] = useState<ActionItem | null>(null);

  const open = (a: ActionItem) => {
    setPicked(a);
    setDrawerOpen(true);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
      <div className="border-b px-3 py-2">
        <div className="text-[14px] font-semibold">Quick Actions</div>
        <div className="text-[12px] text-muted-foreground">
          Launcher page • common workflows • same drawer drill-down
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {actions.map((a) => (
            <Tile key={a.key} a={a} onOpen={open} />
          ))}
        </div>
      </div>

      <SmartDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={picked?.title || "Details"}
        subtitle={picked?.subtitle || ""}
        width={900}
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-[12px] text-muted-foreground truncate">
              Dummy now • later connect forms/routes
            </div>
            <Button variant="outline" className="rounded-none h-9 text-[12px]" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-[12px]">
          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="text-[12px] font-semibold">Workflow steps</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              This becomes a real wizard later.
            </div>
          </div>

          <div className="border bg-[hsl(var(--card))]">
            <div className="px-3 py-2 border-b">
              <div className="text-[12px] font-semibold">Steps</div>
            </div>
            <div className="p-3">
              <ol className="list-decimal pl-5 space-y-2 text-[12px]">
                {(picked?.steps || []).map((s, i) => (
                  <li key={i} className="text-muted-foreground">
                    <span className="text-foreground">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="text-[12px] font-semibold">Hook point</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              On click: route to feature page OR open right form wizard.
            </div>
          </div>
        </div>
      </SmartDrawer>
    </div>
  );
}
