// peoplehr/employees/employees/activeemployees/forms/EmployeeProfile.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  User,
  Mail,
  Phone,
  Building2,
  Briefcase,
  MapPin,
  CalendarClock,
  BadgeCheck,
  FileText,
  SquareArrowOutUpRight,
} from "lucide-react";

export const formMeta = {
  title: "Employee Profile",
  subtitle: "Read-only summary with quick actions (edit, documents).",
};

type Props = {
  row?: RowData | null;
  onClose?: () => void;
  onRowAction?: (action: string, row: RowData) => void;
};

function pill(status: string) {
  const s = status.toLowerCase();
  if (s === "active") return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (s === "probation") return "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
  if (s === "notice") return "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

export default function EmployeeProfile({ row, onClose, onRowAction }: Props) {
  const r = row || ({} as RowData);

  const view = useMemo(() => {
    return {
      empCode: String(r.empCode || "—"),
      fullName: String(r.fullName || "—"),
      status: String(r.status || "—"),
      email: String(r.email || "—"),
      mobile: String(r.mobile || "—"),
      businessUnit: String(r.businessUnit || "—"),
      department: String(r.department || "—"),
      designation: String(r.designation || "—"),
      manager: String(r.manager || "—"),
      location: String(r.location || "—"),
      employmentType: String(r.employmentType || "—"),
      joinDate: String(r.joinDate || "—"),
      grade: String(r.grade || "—"),
      costCenter: String(r.costCenter || "—"),
      payrollGroup: String(r.payrollGroup || "—"),
      remarks: String(r.remarks || ""),
    };
  }, [r]);

  const hasRow = !!row;

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] rounded-none">
          {/* Top bar */}
          <div className="border-b px-4 py-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="text-sm font-semibold truncate">{hasRow ? view.fullName : "No employee selected"}</div>
                {hasRow ? (
                  <span className={cn("px-2 py-[2px] border text-xs inline-flex items-center gap-1 rounded-none", pill(view.status))}>
                    <BadgeCheck className="w-4 h-4" />
                    {view.status}
                  </span>
                ) : null}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {hasRow ? (
                  <>
                    <span className="font-medium text-foreground">{view.empCode}</span> • {view.employmentType}
                  </>
                ) : (
                  "Go back to Employees and select a row."
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => onClose?.()}>
                Back
              </Button>

              {hasRow ? (
                <>
                  <Button
                    variant="outline"
                    className="rounded-none text-xs"
                    onClick={() => onRowAction?.("documents", row as RowData)}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Documents
                  </Button>

                  <Button
                    className="rounded-none text-xs"
                    onClick={() => onRowAction?.("edit", row as RowData)}
                  >
                    <SquareArrowOutUpRight className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </>
              ) : null}
            </div>
          </div>

          {/* Body */}
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <Card title="Contact">
              <Line icon={Mail} label="Email" value={view.email} />
              <Line icon={Phone} label="Mobile" value={view.mobile} />
            </Card>

            <Card title="Organization">
              <Line icon={Building2} label="Business Unit" value={view.businessUnit} />
              <Line icon={Briefcase} label="Department" value={view.department} />
              <Line icon={User} label="Manager" value={view.manager} />
            </Card>

            <Card title="Role">
              <Line icon={Briefcase} label="Designation" value={view.designation} />
              <Line icon={MapPin} label="Location" value={view.location} />
              <Line icon={CalendarClock} label="Join Date" value={view.joinDate} />
            </Card>

            <Card title="Payroll Basics">
              <Line icon={InfoIcon} label="Grade" value={view.grade} />
              <Line icon={InfoIcon} label="Cost Center" value={view.costCenter} />
              <Line icon={InfoIcon} label="Payroll Group" value={view.payrollGroup} />
            </Card>

            {view.remarks ? (
              <div className="md:col-span-2 border bg-[hsl(var(--background))] p-3 rounded-none">
                <div className="font-semibold mb-1">Notes</div>
                <div className="text-muted-foreground">{view.remarks}</div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
      <div className="font-semibold mb-2">{title}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Line({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 mt-[1px] text-muted-foreground" />
      <div className="min-w-0">
        <div className="text-muted-foreground">{label}</div>
        <div className="text-foreground font-medium truncate">{value}</div>
      </div>
    </div>
  );
}

function InfoIcon({ className }: { className?: string }) {
  return <span className={cn("w-4 h-4 inline-block", className)} />;
}

(EmployeeProfile as any).formMeta = formMeta;
