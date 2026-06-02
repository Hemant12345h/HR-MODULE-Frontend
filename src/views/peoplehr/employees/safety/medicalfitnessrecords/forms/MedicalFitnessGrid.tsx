// peoplehr/employees/safety/medicalfitnessrecords/forms/MedicalFitnessGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  Info,
  FileText,
  SquareArrowOutUpRight,
  Copy,
  Ban,
  Building2,
  UserRound,
  CalendarClock,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  BadgeCheck,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker, { type DateRangeValue } from "@/compos/other/SmartDatePicker";
import SmartSelect from "@/compos/other/SmartSelect";

export const medicalFitnessGridMeta = {
  title: "Medical Fitness Records",
  subtitle: "Track medical exams, fitness status, validity and certificates for employees.",
};

const DUMMY: RowData[] = [
  {
    id: 1,
    empCode: "EMP-0102",
    empName: "Meera Iyer",
    department: "Operations",
    location: "Mundra",
    examType: "ANNUAL",
    fitnessStatus: "FIT",
    examDate: "2025-12-05",
    validFrom: "2025-12-05",
    validTo: "2026-12-04",
    medicalCenter: "City Health Clinic",
    doctor: "Dr. Shah",
    certificateNo: "MFR-2025-331",
    docUrl: "/assets/sample-invoice.pdf",
    remarks: "No restrictions.",
  },
  {
    id: 2,
    empCode: "EMP-0219",
    empName: "Amit Patel",
    department: "IT",
    location: "Ahmedabad",
    examType: "PRE_EMPLOYMENT",
    fitnessStatus: "RESTRICTED",
    examDate: "2025-11-12",
    validFrom: "2025-11-12",
    validTo: "2025-12-24",
    medicalCenter: "MedCare Diagnostics",
    doctor: "Dr. Mehta",
    certificateNo: "MFR-2025-118",
    docUrl: "/assets/sample-invoice.pdf",
    remarks: "Night shift restriction (dummy).",
  },
  {
    id: 3,
    empCode: "EMP-0077",
    empName: "Rohit Verma",
    department: "Security",
    location: "Surat",
    examType: "FIT_TO_WORK",
    fitnessStatus: "UNFIT",
    examDate: "2025-10-02",
    validFrom: "2025-10-02",
    validTo: "2025-11-01",
    medicalCenter: "Prime Hospital",
    doctor: "Dr. Kulkarni",
    certificateNo: "MFR-2025-078",
    docUrl: "",
    remarks: "Follow-up required (dummy).",
  },
];

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function addDaysYmd(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function isExpired(validTo?: string) {
  const v = String(validTo || "").trim();
  if (!v) return false;
  return v < ymdToday();
}
function isExpiringSoon(validTo?: string, days = 30) {
  const v = String(validTo || "").trim();
  if (!v) return false;
  if (v < ymdToday()) return false;
  return v <= addDaysYmd(days);
}

type Tone = "ok" | "warn" | "bad" | "info";
function tonePill(t: Tone) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
}

function validityTone(validTo?: string): Tone {
  if (!validTo) return "info";
  if (isExpired(validTo)) return "bad";
  if (isExpiringSoon(validTo, 30)) return "warn";
  return "ok";
}
function validityLabel(validTo?: string) {
  if (!validTo) return "NO VALIDITY";
  if (isExpired(validTo)) return "EXPIRED";
  if (isExpiringSoon(validTo, 30)) return "EXPIRING";
  return "VALID";
}

function fitnessTone(fitnessStatus?: string): Tone {
  const fs = String(fitnessStatus || "").toUpperCase();
  if (fs === "UNFIT") return "bad";
  if (fs === "RESTRICTED") return "warn";
  if (fs === "FIT") return "ok";
  return "info";
}

function DocFrame({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No certificate attached.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? (
    <iframe src={u} className="w-full h-[80vh] border rounded-none" />
  ) : (
    <img src={u} className="max-w-full border rounded-none" />
  );
}

function FitnessCard({
  row,
  index,
  active,
  onRowAction,
  onViewDoc,
}: {
  row: RowData;
  index: number;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
  onViewDoc: (row: RowData) => void;
}) {
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const empCode = String((row as any).empCode || "—");
  const empName = String((row as any).empName || "—");
  const dept = String((row as any).department || "—");
  const loc = String((row as any).location || "—");

  const examType = String((row as any).examType || "—");
  const fitnessStatus = String((row as any).fitnessStatus || "—");
  const examDate = String((row as any).examDate || "—");
  const validTo = String((row as any).validTo || "");
  const center = String((row as any).medicalCenter || "—");
  const doctor = String((row as any).doctor || "—");
  const cert = String((row as any).certificateNo || "—");
  const remarks = String((row as any).remarks || "");

  const vTone = validityTone(validTo);
  const fTone = fitnessTone(fitnessStatus);

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", row)}
    >
      {/* header */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground flex-wrap">
            <span className="border px-2 py-[2px] rounded-none bg-[hsl(var(--background))]">
              S.No: <span className="text-foreground font-medium">{index + 1}</span>
            </span>

            <span className="font-semibold text-foreground truncate">
              {empCode} • {empName}
            </span>

            <span className={cn("border px-2 py-[2px] rounded-none", tonePill(vTone))}>
              {validityLabel(validTo)}
            </span>

            <span className={cn("border px-2 py-[2px] rounded-none", tonePill(fTone))}>
              {fitnessStatus.toUpperCase()}
            </span>
          </div>

          <div className="text-[13px] font-semibold truncate">
            {examType} • Cert: {cert}
          </div>

          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">
              Dept: <span className="text-foreground font-medium">{dept}</span>
              <span className="text-muted-foreground"> • Location: </span>
              <span className="text-foreground font-medium">{loc}</span>
            </span>
          </div>
        </div>

        {/* actions */}
        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="View certificate" onClick={() => onViewDoc(row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Info" onClick={() => onRowAction("info", row)}>
              <Info className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Void" onClick={() => onRowAction("void", row)}>
              <Ban className="w-4 h-4" />
            </IconButton>
          </div>

          <span
            className={cn(
              "px-2 py-[2px] border text-[11px] flex items-center gap-1 rounded-none",
              tonePill(vTone)
            )}
          >
            {vTone === "bad" ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            Valid To: <span className="text-foreground font-medium">{validTo || "—"}</span>
          </span>
        </div>
      </div>

      {/* body */}
      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-[12px]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Exam Date: <span className="text-foreground font-medium">{examDate}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Stethoscope className="w-4 h-4" />
            <span>
              Center: <span className="text-foreground font-medium">{center}</span>
              <span className="text-muted-foreground"> • Doctor: </span>
              <span className="text-foreground font-medium">{doctor}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <UserRound className="w-4 h-4" />
            <span>
              Employee: <span className="text-foreground font-medium">{empName}</span>
            </span>
          </div>

          {remarks ? (
            <div className="flex items-start gap-2 text-muted-foreground">
              <BadgeCheck className="w-4 h-4 mt-[2px]" />
              <span className="line-clamp-2">{remarks}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-3 pt-2 border-t text-[11px] text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">
            {empCode} • {examType}
          </span>
          <span className="whitespace-nowrap">
            Fitness: <span className="text-foreground font-medium">{fitnessStatus}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function MedicalFitnessGrid({
  onRowAction,
  selectedRow,
  rows,
  onListContextChange,
  onRequestListPdf,
}: {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
  onListContextChange?: (rows: RowData[], filterLabel: string) => void;
  onRequestListPdf?: (rows: RowData[], filterLabel: string) => void;
}) {
  const data = rows?.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [bucket, setBucket] = useState<"ALL" | "VALID" | "EXPIRING" | "EXPIRED">("ALL");
  const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [bu, setBu] = useState<string>("ALL");

  const [openDoc, setOpenDoc] = useState(false);
  const [docRow, setDocRow] = useState<RowData | null>(null);

  const buOptions = useMemo(
    () => [
      { label: "All Business Units", value: "ALL" },
      { label: "Mundra BU", value: "MUNDRA" },
      { label: "Ahmedabad BU", value: "AMD" },
      { label: "Surat BU", value: "SURAT" },
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const from = String(range.from || "").trim();
    const to = String(range.to || "").trim();

    return data.filter((r) => {
      const vt = String((r as any).validTo || "");
      const loc = String((r as any).location || "");

      // BU filter (dummy mapping by location)
      if (bu !== "ALL") {
        if (bu === "MUNDRA" && loc.toLowerCase() !== "mundra") return false;
        if (bu === "AMD" && loc.toLowerCase() !== "ahmedabad") return false;
        if (bu === "SURAT" && loc.toLowerCase() !== "surat") return false;
      }

      if (bucket === "EXPIRED" && !isExpired(vt)) return false;
      if (bucket === "EXPIRING" && !isExpiringSoon(vt, 30)) return false;
      if (bucket === "VALID" && (isExpired(vt) || isExpiringSoon(vt, 30))) return false;

      // Date range filter (examDate)
      const ex = String((r as any).examDate || "");
      if (from && ex && ex < from) return false;
      if (to && ex && ex > to) return false;

      if (!q) return true;

      const hay = [
        (r as any).empCode,
        (r as any).empName,
        (r as any).department,
        (r as any).location,
        (r as any).examType,
        (r as any).fitnessStatus,
        (r as any).examDate,
        (r as any).validTo,
        (r as any).medicalCenter,
        (r as any).doctor,
        (r as any).certificateNo,
        (r as any).remarks,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, bucket, range, bu]);

  const filterLabel =
    bucket === "ALL" ? "All" : bucket === "VALID" ? "Valid" : bucket === "EXPIRING" ? "Expiring (30d)" : "Expired";

  useEffect(() => {
    onListContextChange?.(filtered, filterLabel);
  }, [filtered, filterLabel, onListContextChange]);

  return (
    <div className="w-full h-full flex flex-col">
      {/* header row (same as earlier, compact) */}
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee, cert, type, center..."
                className="bg-transparent outline-none text-[12px] w-[360px] max-w-[70vw]"
              />
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
              <select
                value={bucket}
                onChange={(e) => setBucket(e.target.value as any)}
                className="bg-transparent outline-none text-[12px]"
              >
                <option value="ALL">All</option>
                <option value="VALID">Valid</option>
                <option value="EXPIRING">Expiring (30 days)</option>
                <option value="EXPIRED">Expired</option>
              </select>

              <IconButton title="Records PDF" onClick={() => onRequestListPdf?.(filtered, filterLabel)}>
                <FileText className="w-4 h-4" />
              </IconButton>
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
              <div className="text-[11px] text-muted-foreground">Exam range:</div>
              <div className="border-l pl-2">
                <SmartDatePicker
                  mode="range"
                  value={range}
                  placeholder="Select range"
                  onChange={(v) => setRange(v as any)}
                />
              </div>
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
              <div className="text-[11px] text-muted-foreground">BU:</div>
              <div className="min-w-[220px]">
                <SmartSelect
                  type="single"
                  value={bu}
                  options={buOptions}
                  placeholder="Select BU"
                  onChange={(v) => setBu(String(v || "ALL"))}
                />
              </div>
            </div>
          </div>

          <p className="text-[12px] text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filtered.length}</span> records.
          </p>
        </div>
      </div>

      {/* grid cards */}
      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData, idx: number) => {
            const active = selectedRow && selectedRow.id === r.id;
            return (
              <FitnessCard
                key={r.id as React.Key}
                row={r}
                index={idx}
                active={!!active}
                onRowAction={onRowAction}
                onViewDoc={(row) => {
                  setDocRow(row);
                  setOpenDoc(true);
                }}
              />
            );
          })}
        </div>
      </div>

      {/* certificate preview drawer */}
      <SmartDrawer
        open={openDoc}
        onOpenChange={setOpenDoc}
        title="Fitness Certificate"
        subtitle={
          docRow
            ? `${String((docRow as any).empCode || "")} • ${String((docRow as any).certificateNo || "—")}`
            : ""
        }
        width={980}
      >
        <DocFrame url={String((docRow as any)?.docUrl || "")} />
      </SmartDrawer>
    </div>
  );
}

(MedicalFitnessGrid as any).formMeta = medicalFitnessGridMeta;
