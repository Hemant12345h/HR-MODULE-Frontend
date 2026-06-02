// peoplehr/employees/employees/activeemployees/forms/ActiveEmployeesGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  Building2,
  Briefcase,
  MapPin,
  Users,
  BadgeCheck,
  BadgeX,
  Info,
  SquareArrowOutUpRight,
  FileText,
  User,
  UserX,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

export const activeEmployeesGridMeta = {
  title: "Active Employees",
  subtitle: "Search, filter, and manage active employee records (profile, documents, status).",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    empCode: "EMP-00012",
    fullName: "Aarav Mehta",
    businessUnit: "Corporate",
    department: "PeopleOps",
    designation: "HR Executive",
    manager: "Neha Jain",
    employmentType: "Permanent",
    location: "Ahmedabad",
    email: "aarav.mehta@company.com",
    mobile: "+91 98765 12012",
    joinDate: "2024-07-15",
    grade: "G4",
    costCenter: "CC-1001",
    payrollGroup: "Monthly",
    lastWorkingDay: "",
    remarks: "Good standing",
  },
  {
    id: 2,
    status: "active",
    empCode: "EMP-00021",
    fullName: "Sara Khan",
    businessUnit: "Operations",
    department: "Operations",
    designation: "Site Supervisor",
    manager: "Rohit Sharma",
    employmentType: "Permanent",
    location: "Mundra",
    email: "sara.khan@company.com",
    mobile: "+91 98765 33021",
    joinDate: "2023-11-01",
    grade: "G6",
    costCenter: "CC-2102",
    payrollGroup: "Monthly",
    lastWorkingDay: "",
    remarks: "Safety trained",
  },
  {
    id: 3,
    status: "probation",
    empCode: "EMP-00034",
    fullName: "Karthik Iyer",
    businessUnit: "Manufacturing",
    department: "Production",
    designation: "Production Associate",
    manager: "Vikram Patel",
    employmentType: "Permanent",
    location: "Surat",
    email: "karthik.iyer@company.com",
    mobile: "+91 98765 44034",
    joinDate: "2025-10-05",
    grade: "G3",
    costCenter: "CC-3101",
    payrollGroup: "Monthly",
    lastWorkingDay: "",
    remarks: "Probation 90 days",
  },
  {
    id: 4,
    status: "notice",
    empCode: "EMP-00008",
    fullName: "Priya Nair",
    businessUnit: "Corporate",
    department: "Finance",
    designation: "Accounts Officer",
    manager: "Ankit Verma",
    employmentType: "Permanent",
    location: "Ahmedabad",
    email: "priya.nair@company.com",
    mobile: "+91 98765 11008",
    joinDate: "2022-02-10",
    grade: "G5",
    costCenter: "CC-1203",
    payrollGroup: "Monthly",
    lastWorkingDay: "2026-01-31",
    remarks: "Resigned",
  },
  {
    id: 5,
    status: "active",
    empCode: "EMP-00055",
    fullName: "Rahul Dev",
    businessUnit: "Operations",
    department: "Security",
    designation: "Security Officer",
    manager: "Sameer Khan",
    employmentType: "Contract",
    location: "Mundra",
    email: "rahul.dev@company.com",
    mobile: "+91 98765 88055",
    joinDate: "2025-05-12",
    grade: "C2",
    costCenter: "CC-2404",
    payrollGroup: "Weekly",
    lastWorkingDay: "",
    remarks: "Vendor payroll",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();

  if (s === "active")
    return { label: "Active", icon: BadgeCheck, className: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (s === "probation")
    return { label: "Probation", icon: Info, className: "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5" };
  if (s === "notice")
    return { label: "Notice", icon: Info, className: "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-500/5" };

  if (s === "inactive")
    return { label: "Inactive", icon: BadgeX, className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };

  return { label: status || "Unknown", icon: Info, className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function uniq(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

export default function ActiveEmployeesGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "PROBATION" | "NOTICE">("ALL");
  const [bu, setBu] = useState<string>("ALL");
  const [dept, setDept] = useState<string>("ALL");
  const [loc, setLoc] = useState<string>("ALL");
  const [type, setType] = useState<string>("ALL");

  const options = useMemo(() => {
    return {
      bu: uniq(data.map((r) => String(r.businessUnit || ""))),
      dept: uniq(data.map((r) => String(r.department || ""))),
      loc: uniq(data.map((r) => String(r.location || ""))),
      type: uniq(data.map((r) => String(r.employmentType || ""))),
    };
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = String(r.status || "").toLowerCase();

      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "PROBATION" && s !== "probation") return false;
      if (status === "NOTICE" && s !== "notice") return false;

      if (bu !== "ALL" && String(r.businessUnit || "") !== bu) return false;
      if (dept !== "ALL" && String(r.department || "") !== dept) return false;
      if (loc !== "ALL" && String(r.location || "") !== loc) return false;
      if (type !== "ALL" && String(r.employmentType || "") !== type) return false;

      if (!q) return true;

      const hay = [
        r.empCode,
        r.fullName,
        r.businessUnit,
        r.department,
        r.designation,
        r.manager,
        r.employmentType,
        r.location,
        r.email,
        r.mobile,
        r.joinDate,
        r.grade,
        r.costCenter,
        r.payrollGroup,
        r.remarks,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, bu, dept, loc, type]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const active = filtered.filter((r) => String(r.status || "").toLowerCase() === "active").length;
    const probation = filtered.filter((r) => String(r.status || "").toLowerCase() === "probation").length;
    const notice = filtered.filter((r) => String(r.status || "").toLowerCase() === "notice").length;
    return { total, active, probation, notice };
  }, [filtered]);

  const deactivate = (row: RowData) => {
    const code = String(row.empCode || row.fullName || "");
    showConfirmToast({
      title: "Deactivate Employee?",
      message: code
        ? `Deactivate ${code}? This will remove them from Active Employees.`
        : "Deactivate this employee? This will remove them from Active Employees.",
      yesLabel: "Yes, deactivate",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success("Employee deactivated (dummy).");
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Filters */}
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, code, dept, email…"
              className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(["ALL", "ACTIVE", "PROBATION", "NOTICE"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatus(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  status === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <SelectBox icon={Building2} label="BU" value={bu} setValue={setBu} options={["ALL", ...options.bu]} />
          <SelectBox icon={Briefcase} label="Dept" value={dept} setValue={setDept} options={["ALL", ...options.dept]} />
          <SelectBox icon={MapPin} label="Location" value={loc} setValue={setLoc} options={["ALL", ...options.loc]} />
          <SelectBox icon={Users} label="Type" value={type} setValue={setType} options={["ALL", ...options.type]} />

          <div className="ml-auto flex items-center gap-3 text-muted-foreground">
            <span>
              Total: <span className="text-foreground font-medium">{stats.total}</span>
            </span>
            <span>
              Active: <span className="text-foreground font-medium">{stats.active}</span>
            </span>
            <span>
              Probation: <span className="text-foreground font-medium">{stats.probation}</span>
            </span>
            <span>
              Notice: <span className="text-foreground font-medium">{stats.notice}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="min-w-[1100px] w-full">
          <div className="sticky top-0 z-10 bg-[hsl(var(--background))] border-b">
            <div className="grid grid-cols-[160px_220px_160px_170px_160px_150px_140px_160px] text-xs">
              <HeaderCell>Employee</HeaderCell>
              <HeaderCell>Name</HeaderCell>
              <HeaderCell>BU</HeaderCell>
              <HeaderCell>Department</HeaderCell>
              <HeaderCell>Designation</HeaderCell>
              <HeaderCell>Location</HeaderCell>
              <HeaderCell>Status</HeaderCell>
              <HeaderCell right>Actions</HeaderCell>
            </div>
          </div>

          {filtered.map((r) => {
            const active = selectedRow && selectedRow.id === r.id;
            const statusMeta = badgeForStatus(String(r.status || ""));
            const StatusIcon = statusMeta.icon;

            return (
              <div
                key={String(r.id)}
                className={cn(
                  "grid grid-cols-[160px_220px_160px_170px_160px_150px_140px_160px] text-xs border-b cursor-pointer select-none",
                  active ? "bg-[hsl(var(--card))] border-l-[6px] border-l-[hsl(var(--primary))]" : "hover:bg-[hsl(var(--card))]"
                )}
                onClick={() => onRowAction("select", r)}
              >
                <Cell>
                  <div className="font-semibold">{String(r.empCode || "—")}</div>
                  <div className="text-muted-foreground">{String(r.employmentType || "—")}</div>
                </Cell>

                <Cell>
                  <div className="font-semibold truncate">{String(r.fullName || "—")}</div>
                  <div className="text-muted-foreground truncate">{String(r.email || "—")}</div>
                </Cell>

                <Cell className="truncate">{String(r.businessUnit || "—")}</Cell>
                <Cell className="truncate">{String(r.department || "—")}</Cell>

                <Cell>
                  <div className="truncate">{String(r.designation || "—")}</div>
                  <div className="text-muted-foreground truncate">Mgr: {String(r.manager || "—")}</div>
                </Cell>

                <Cell className="truncate">{String(r.location || "—")}</Cell>

                <Cell>
                  <span className={cn("px-2 py-[2px] border inline-flex items-center gap-1 rounded-none", statusMeta.className)}>
                    <StatusIcon className="w-4 h-4" />
                    {statusMeta.label}
                  </span>
                  {String(r.status || "").toLowerCase() === "notice" && r.lastWorkingDay ? (
                    <div className="mt-1 text-muted-foreground">LWD: {String(r.lastWorkingDay)}</div>
                  ) : null}
                </Cell>

                <Cell right onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton title="Profile" onClick={() => onRowAction("profile", r)}>
                      <User className="w-4 h-4" />
                    </IconButton>

                    <IconButton title="Documents" onClick={() => onRowAction("documents", r)}>
                      <FileText className="w-4 h-4" />
                    </IconButton>

                    <IconButton title="Edit" onClick={() => onRowAction("edit", r)}>
                      <SquareArrowOutUpRight className="w-4 h-4" />
                    </IconButton>

                    <IconButton
                      danger
                      title="Deactivate"
                      onClick={() => {
                        if (String(r.status || "").toLowerCase() !== "active") {
                          toast.info("Only Active employees can be deactivated from here.");
                          return;
                        }
                        deactivate(r);
                      }}
                    >
                      <UserX className="w-4 h-4" />
                    </IconButton>
                  </div>
                </Cell>
              </div>
            );
          })}

          {!filtered.length ? (
            <div className="p-6 text-xs text-muted-foreground">No employees match your filters.</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function HeaderCell({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <div className={cn("px-3 py-2 font-semibold text-xs", right ? "text-right" : "text-left")}>{children}</div>
  );
}
function Cell({
  children,
  className,
  right,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  right?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}) {
  return (
    <div className={cn("px-3 py-2", right ? "text-right" : "text-left", className)} onClick={onClick}>
      {children}
    </div>
  );
}

function SelectBox({
  icon: Icon,
  label,
  value,
  setValue,
  options,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  setValue: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <span className="text-muted-foreground">{label}:</span>
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="bg-transparent outline-none text-xs"
      >
        {options.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
}

(ActiveEmployeesGrid as any).formMeta = activeEmployeesGridMeta;
