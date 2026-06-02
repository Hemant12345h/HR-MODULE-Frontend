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
];

export type RegType = "Missing Punch" | "Late" | "Wrong Shift" | "Forgot Swipe" | "On Duty" | "WFH";
export type RegStatus = "draft" | "submitted" | "pending" | "approved" | "rejected" | "cancelled";

export function minsToHHMM(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export const DUMMY_REG_REQUESTS: RowData[] = [
  {
    id: "REG-001",
    reqNo: "REG-2025-001",
    date: "2025-12-23",
    empCode: "E1002",
    empName: "Diya Shah",
    team: "OPS-SEC",
    bu: "Operations",
    site: "Mundra",

    type: "Missing Punch",
    currentStatus: "Late",
    currentIn: "22:14",
    currentOut: "06:03",
    currentShift: "NIT (22:00-06:00)",

    requestedStatus: "Present",
    requestedIn: "22:00",
    requestedOut: "06:03",
    requestedShift: "NIT (22:00-06:00)",

    reason: "Biometric IN failed; supervisor informed at gate.",
    attachRef: "DOC-OTR-1212",
    workflow: "Supervisor → HR",
    status: "pending",
    submittedAt: "2025-12-23 09:30",

    approvalBy: "",
    approvalAt: "",
    approvalRemark: "",

    // day timeline data (dummy)
    punches: [
      { t: "22:14", type: "BIO", label: "IN punch recorded" },
      { t: "06:03", type: "BIO", label: "OUT punch recorded" },
    ],
    changes: [
      { t: "09:30", type: "REQ", label: "Regularization submitted", by: "E1002" },
    ],
  },
  {
    id: "REG-002",
    reqNo: "REG-2025-002",
    date: "2025-12-22",
    empCode: "E1001",
    empName: "Aarav Patel",
    team: "CORP-ADM",
    bu: "Corporate",
    site: "Ahmedabad",

    type: "Wrong Shift",
    currentStatus: "Present",
    currentIn: "09:05",
    currentOut: "18:01",
    currentShift: "GEN (09:00-18:00)",

    requestedStatus: "Present",
    requestedIn: "09:05",
    requestedOut: "18:01",
    requestedShift: "ADM (10:00-19:00)",

    reason: "Shift was changed but not applied in system.",
    attachRef: "",
    workflow: "Supervisor → HR",
    status: "approved",
    submittedAt: "2025-12-22 19:10",

    approvalBy: "HR",
    approvalAt: "2025-12-22 20:05",
    approvalRemark: "Shift corrected as per roster.",

    punches: [
      { t: "09:05", type: "GEO", label: "IN (geo verified)" },
      { t: "18:01", type: "GEO", label: "OUT (geo verified)" },
    ],
    changes: [
      { t: "19:10", type: "REQ", label: "Regularization submitted", by: "E1001" },
      { t: "20:05", type: "APR", label: "Approved", by: "HR" },
    ],
  },
];
