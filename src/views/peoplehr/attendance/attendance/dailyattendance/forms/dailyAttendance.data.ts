import type { RowData } from "@/compos/DataTablePro/types";

export type AttendanceStatus = "Present" | "Absent" | "Late" | "Half-day" | "On duty" | "WFH";
export type AttendanceSource = "Biometric" | "Mobile" | "Geo" | "Manual";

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

export const DUMMY_DAILY: RowData[] = [
  {
    id: "DA-001",
    date: "2025-12-23",
    empCode: "E1002",
    empName: "Diya Shah",
    team: "OPS-SEC",
    bu: "Operations",
    site: "Mundra",

    status: "Late",
    shift: "NIT (22:00-06:00)",
    inTime: "22:14",
    outTime: "06:03",
    workMins: 469,

    source: "Biometric",
    bioImported: true,
    bioDevice: "BIO-MUN-02",
    bioBatch: "IMP-2025-12-23-01",

    geoRequired: true,
    geoVerified: false,
    geoReason: "No geo punch on IN",
    exceptions: ["Missing Geo-IN"],
    remarks: "",
    supervisorRemark: "",
  },
  {
    id: "DA-002",
    date: "2025-12-23",
    empCode: "E1001",
    empName: "Aarav Patel",
    team: "CORP-ADM",
    bu: "Corporate",
    site: "Ahmedabad",

    status: "Present",
    shift: "GEN (09:00-18:00)",
    inTime: "09:02",
    outTime: "18:06",
    workMins: 544,

    source: "Geo",
    bioImported: false,
    bioDevice: "",
    bioBatch: "",

    geoRequired: true,
    geoVerified: true,
    geoZone: "HQ Geofence",
    geoInLat: 23.0225,
    geoInLng: 72.5714,
    geoOutLat: 23.0226,
    geoOutLng: 72.5715,

    exceptions: [],
    remarks: "",
    supervisorRemark: "",
  },
  {
    id: "DA-003",
    date: "2025-12-23",
    empCode: "E1003",
    empName: "Kabir Mehta",
    team: "MFG-A",
    bu: "Manufacturing",
    site: "Surat",

    status: "Absent",
    shift: "GEN (09:00-18:00)",
    inTime: "",
    outTime: "",
    workMins: 0,

    source: "Manual",
    bioImported: false,
    bioDevice: "",
    bioBatch: "",

    geoRequired: false,
    geoVerified: false,

    exceptions: ["No punches"],
    remarks: "On leave (pending)",
    supervisorRemark: "",
  },
];

export const DUMMY_BIO_DEVICES = [
  { deviceId: "BIO-MUN-01", site: "Mundra", lastSeen: "2025-12-23 09:10", status: "online" },
  { deviceId: "BIO-MUN-02", site: "Mundra", lastSeen: "2025-12-23 09:12", status: "online" },
  { deviceId: "BIO-AHD-01", site: "Ahmedabad", lastSeen: "2025-12-23 08:58", status: "offline" },
];

export const DUMMY_BIO_IMPORTS = [
  { batchId: "IMP-2025-12-23-01", at: "2025-12-23 09:15", deviceCount: 3, records: 412, failed: 7, status: "partial" },
  { batchId: "IMP-2025-12-22-02", at: "2025-12-22 18:30", deviceCount: 3, records: 398, failed: 0, status: "success" },
];

export const DUMMY_GEO_PUNCHES: RowData[] = [
  {
    id: "GP-001",
    date: "2025-12-23",
    empCode: "E1001",
    empName: "Aarav Patel",
    punchType: "IN",
    time: "09:02",
    lat: 23.0225,
    lng: 72.5714,
    zone: "HQ Geofence",
    withinFence: true,
    device: "Mobile",
    accuracyM: 18,
  },
  {
    id: "GP-002",
    date: "2025-12-23",
    empCode: "E1001",
    empName: "Aarav Patel",
    punchType: "OUT",
    time: "18:06",
    lat: 23.0226,
    lng: 72.5715,
    zone: "HQ Geofence",
    withinFence: true,
    device: "Mobile",
    accuracyM: 24,
  },
];

export function minsToHHMM(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
