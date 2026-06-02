"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { Button } from "@/components/ui/button";
import SimpleTabs from "@/compos/other/SimpleTabs";
import { AlertTriangle, CheckCircle2, Clock4, XCircle } from "lucide-react";

type RowType = "Approval" | "Alert";
type Status = "Pending" | "Overdue" | "In Review" | "Done";

type QueueRow = {
  sno: number;
  id: string;
  type: RowType;
  title: string;
  owner: string;
  created: string;
  age: string;
  status: Status;
  priority: "High" | "Medium" | "Low";
};

function pillCls(status: Status) {
  if (status === "Pending") return "border-amber-600 text-amber-600 bg-amber-500/5";
  if (status === "Overdue") return "border-red-600 text-red-600 bg-red-500/5";
  if (status === "In Review") return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
  return "border-green-600 text-green-600 bg-green-500/5";
}

function FilterRow({
  value,
  onChange,
}: {
  value: { status: "All" | Status; priority: "All" | "High" | "Medium" | "Low"; search: string };
  onChange: (v: { status: "All" | Status; priority: "All" | "High" | "Medium" | "Low"; search: string }) => void;
}) {
  return (
    <div className="border bg-[hsl(var(--background))] p-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-[12px]">
        <div className="md:col-span-3">
          <div className="text-[12px] text-muted-foreground mb-1">Status</div>
          <select
            value={value.status}
            onChange={(e) => onChange({ ...value, status: e.target.value as any })}
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          >
            <option>All</option>
            <option>Pending</option>
            <option>In Review</option>
            <option>Overdue</option>
            <option>Done</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[12px] text-muted-foreground mb-1">Priority</div>
          <select
            value={value.priority}
            onChange={(e) => onChange({ ...value, priority: e.target.value as any })}
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          >
            <option>All</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </div>

        <div className="md:col-span-6">
          <div className="text-[12px] text-muted-foreground mb-1">Search</div>
          <input
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
            placeholder="Employee / Doc / Ticket / ID…"
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          />
        </div>
      </div>
    </div>
  );
}

function QueueTable({
  rows,
  onPick,
}: {
  rows: QueueRow[];
  onPick: (r: QueueRow) => void;
}) {
  return (
    <div className="border bg-[hsl(var(--card))] overflow-auto">
      <table className="w-full text-[12px]">
        <thead className="sticky top-0 bg-[hsl(var(--card))] border-b">
          <tr className="text-left">
            <th className="p-2 border-r w-[70px]">S.No</th>
            <th className="p-2 border-r w-[120px]">Type</th>
            <th className="p-2 border-r">Title</th>
            <th className="p-2 border-r w-[150px]">Owner</th>
            <th className="p-2 border-r w-[120px]">Age</th>
            <th className="p-2 border-r w-[120px]">Priority</th>
            <th className="p-2 w-[140px]">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className="border-b hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              onClick={() => onPick(r)}
            >
              <td className="p-2 border-r">{r.sno}</td>
              <td className="p-2 border-r">{r.type}</td>
              <td className="p-2 border-r">
                <div className="font-semibold">{r.title}</div>
                <div className="text-[12px] text-muted-foreground">{r.id} • {r.created}</div>
              </td>
              <td className="p-2 border-r">{r.owner}</td>
              <td className="p-2 border-r">{r.age}</td>
              <td className="p-2 border-r">{r.priority}</td>
              <td className="p-2">
                <span className={cn("inline-flex border px-2 py-1", pillCls(r.status))}>{r.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PeopleHRAlertsApprovalsDashboard() {
  // ✅ FIX: controlled tabs state
  const [activeTab, setActiveTab] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [picked, setPicked] = useState<QueueRow | null>(null);

  const [filters, setFilters] = useState({
    status: "All" as "All" | Status,
    priority: "All" as "All" | "High" | "Medium" | "Low",
    search: "",
  });

  const approvals: QueueRow[] = useMemo(
    () => [
      { sno: 1, id: "LV-1192", type: "Approval", title: "Leave approval: Rahul (2 days)", owner: "You", created: "Today", age: "3h", status: "Pending", priority: "Medium" },
      { sno: 2, id: "CL-441", type: "Approval", title: "Claim: Travel reimbursement", owner: "You", created: "Yesterday", age: "1d", status: "In Review", priority: "Low" },
      { sno: 3, id: "CHG-88", type: "Approval", title: "Profile change: Bank details", owner: "HR Ops", created: "2 days ago", age: "2d", status: "Pending", priority: "High" },
      { sno: 4, id: "ONB-23", type: "Approval", title: "Onboarding: Docs verification", owner: "Compliance", created: "3 days ago", age: "3d", status: "Overdue", priority: "High" },
    ],
    []
  );

  const alerts: QueueRow[] = useMemo(
    () => [
      { sno: 1, id: "AL-9", type: "Alert", title: "Visa expiry within 45 days", owner: "Compliance", created: "Today", age: "Today", status: "Pending", priority: "High" },
      { sno: 2, id: "AL-4", type: "Alert", title: "Contract renewal due within 30 days", owner: "HR Ops", created: "Today", age: "Today", status: "Pending", priority: "High" },
      { sno: 3, id: "AL-2", type: "Alert", title: "Payroll inputs missing (5 employees)", owner: "Payroll", created: "Today", age: "Today", status: "In Review", priority: "Medium" },
    ],
    []
  );

  const applyFilters = (rows: QueueRow[]) => {
    return rows.filter((r) => {
      if (filters.status !== "All" && r.status !== filters.status) return false;
      if (filters.priority !== "All" && r.priority !== filters.priority) return false;
      if (filters.search.trim()) {
        const q = filters.search.toLowerCase();
        const hay = `${r.id} ${r.title} ${r.owner}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const openRow = (r: QueueRow) => {
    setPicked(r);
    setDrawerOpen(true);
  };

  const approvalsTab = (
    <div className="space-y-3">
      <FilterRow value={filters} onChange={setFilters} />
      <QueueTable rows={applyFilters(approvals)} onPick={openRow} />
    </div>
  );

  const alertsTab = (
    <div className="space-y-3">
      <FilterRow value={filters} onChange={setFilters} />
      <QueueTable rows={applyFilters(alerts)} onPick={openRow} />
    </div>
  );

  const tabs = [
    { title: "Approvals", content: approvalsTab, showDot: true },
    { title: "Alerts", content: alertsTab, showDot: true },
  ];

  const footerLeft = picked
    ? `${picked.type} • ${picked.id} • ${picked.priority} • ${picked.status}`
    : "Select a row";

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
      <div className="border-b px-3 py-2">
        <div className="text-[14px] font-semibold">Alerts & Approvals</div>
        <div className="text-[12px] text-muted-foreground">
          One operational queue • filters • drill-down drawer
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-3">
        <SimpleTabs
          tabs={tabs}
          activeIndex={activeTab}
          onTabChange={(i) => setActiveTab(i)}
          distributeTab
          className="h-full"
        />
      </div>

      <SmartDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={picked?.title || "Details"}
        subtitle={picked ? `${picked.type} • ${picked.id} • Age: ${picked.age}` : ""}
        width={920}
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-[12px] text-muted-foreground truncate">{footerLeft}</div>
            <Button variant="outline" className="rounded-none h-9 text-[12px]" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-[12px]">
          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="text-[12px] font-semibold">Details</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              Put full payload here later (employee, doc refs, attachments, approvals trail).
            </div>
          </div>

          <div className="border bg-[hsl(var(--card))]">
            <div className="px-3 py-2 border-b">
              <div className="text-[12px] font-semibold">Suggested actions</div>
            </div>
            <div className="p-3 grid grid-cols-1 md:grid-cols-3 gap-2">
              <button className="border p-3 text-left hover:border-[hsl(var(--primary))] transition-colors">
                <div className="inline-flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Approve / Acknowledge
                </div>
                <div className="text-[12px] text-muted-foreground mt-1">Complete the item</div>
              </button>
              <button className="border p-3 text-left hover:border-[hsl(var(--primary))] transition-colors">
                <div className="inline-flex items-center gap-2 font-semibold">
                  <Clock4 className="w-4 h-4" /> Request info
                </div>
                <div className="text-[12px] text-muted-foreground mt-1">Ask for missing docs</div>
              </button>
              <button className="border p-3 text-left hover:border-[hsl(var(--primary))] transition-colors">
                <div className="inline-flex items-center gap-2 font-semibold">
                  <XCircle className="w-4 h-4" /> Reject / Escalate
                </div>
                <div className="text-[12px] text-muted-foreground mt-1">Send back or escalate</div>
              </button>
            </div>
          </div>

          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="inline-flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4" /> Audit trail (dummy)
            </div>
            <ul className="mt-2 space-y-2 text-[12px] text-muted-foreground">
              <li>1) Created • System • {picked?.created || "-"}</li>
              <li>2) Assigned • {picked?.owner || "-"} • {picked?.age || "-"}</li>
              <li>3) Next • Approver decision / compliance check</li>
            </ul>
          </div>
        </div>
      </SmartDrawer>
    </div>
  );
}
