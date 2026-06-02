import type { RowData } from "@/compos/DataTablePro/types";

export const BUS = ["Corporate", "Operations", "Manufacturing"];
export const SITES = ["Ahmedabad", "Mundra", "Surat", "Pune"];
export const TEAMS = [
  { code: "CORP-ADM", name: "Corporate Admin", bu: "Corporate", site: "Ahmedabad" },
  { code: "OPS-SEC", name: "Ops Security", bu: "Operations", site: "Mundra" },
  { code: "MFG-A", name: "MFG Line A", bu: "Manufacturing", site: "Surat" },
];

export const EMPLOYEES = [
  { empCode: "E1001", empName: "Aarav Patel", team: "CORP-ADM", bu: "Corporate", site: "Ahmedabad" },
  { empCode: "E1002", empName: "Diya Shah", team: "OPS-SEC", bu: "Operations", site: "Mundra" },
  { empCode: "E1003", empName: "Kabir Mehta", team: "MFG-A", bu: "Manufacturing", site: "Surat" },
  { empCode: "E1004", empName: "Isha Nair", team: "OPS-SEC", bu: "Operations", site: "Mundra" },
];

export type OTStatus = "draft" | "submitted" | "pending" | "approved" | "rejected" | "cancelled";
export type OTType = "PreShift" | "PostShift" | "Holiday" | "WeekOff" | "Emergency";

export const RULES = {
  shiftMinsDefault: 540,        // 9h
  minOtMins: 30,                // ignore below
  roundToMins: 15,              // round down to 15-min blocks
  maxOtMinsPerDay: 240,         // cap
};

export function hhmmToMins(t?: string) {
  if (!t || !t.includes(":")) return 0;
  const [hh, mm] = t.split(":").map((x) => Number(x));
  if (Number.isNaN(hh) || Number.isNaN(mm)) return 0;
  return hh * 60 + mm;
}

export function minsToHHMM(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

export function roundDown(n: number, step: number) {
  if (step <= 0) return n;
  return Math.floor(n / step) * step;
}

// rules-based "actual OT" from worked mins
export function computeActualOT(workMins: number, shiftMins = RULES.shiftMinsDefault) {
  const raw = Math.max(0, workMins - shiftMins);
  const afterMin = raw < RULES.minOtMins ? 0 : raw;
  const rounded = roundDown(afterMin, RULES.roundToMins);
  return clamp(rounded, 0, RULES.maxOtMinsPerDay);
}

export const DUMMY_OT_REQUESTS: RowData[] = [
  {
    id: "OT-001",
    requestNo: "OT-REQ-2025-001",
    date: "2025-12-22",
    empCode: "E1002",
    empName: "Diya Shah",
    team: "OPS-SEC",
    bu: "Operations",
    site: "Mundra",
    otType: "PostShift",
    fromTime: "06:00",
    toTime: "07:30",
    requestedMins: 90,
    reason: "Gate handover + incident report",
    status: "pending",
    submittedAt: "2025-12-22 08:10",
    approver: "Supervisor",
    approvedMins: 0,
    approvalRemark: "",
    actualWorkMins: 630, // 10h30
  },
  {
    id: "OT-002",
    requestNo: "OT-REQ-2025-002",
    date: "2025-12-23",
    empCode: "E1001",
    empName: "Aarav Patel",
    team: "CORP-ADM",
    bu: "Corporate",
    site: "Ahmedabad",
    otType: "PreShift",
    fromTime: "08:00",
    toTime: "09:00",
    requestedMins: 60,
    reason: "Board prep",
    status: "approved",
    submittedAt: "2025-12-23 09:40",
    approver: "HR",
    approvedMins: 45,
    approvalRemark: "Rounded as per policy",
    actualWorkMins: 585, // 9h45
  },
  {
    id: "OT-003",
    requestNo: "OT-REQ-2025-003",
    date: "2025-12-21",
    empCode: "E1003",
    empName: "Kabir Mehta",
    team: "MFG-A",
    bu: "Manufacturing",
    site: "Surat",
    otType: "Emergency",
    fromTime: "18:15",
    toTime: "20:15",
    requestedMins: 120,
    reason: "Breakdown support",
    status: "rejected",
    submittedAt: "2025-12-21 20:40",
    approver: "Supervisor",
    approvedMins: 0,
    approvalRemark: "Not within approved OT window",
    actualWorkMins: 600, // 10h
  },
];
