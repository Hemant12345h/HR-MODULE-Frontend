// peoplehr/employees/safety/compliancedeclarations/forms/DeclarationsGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Copy,
  Info,
  ShieldCheck,
  ShieldAlert,
  BadgeCheck,
  BadgeX,
  UserRound,
  Building2,
  MapPin,
  CalendarClock,
  ClipboardCheck,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker, { type DateRangeValue } from "@/compos/other/SmartDatePicker";
import SmartSelect from "@/compos/other/SmartSelect";

export const declarationsGridMeta = {
  title: "Compliance Declarations",
  subtitle: "Capture employee policy declarations (acceptance, validity, signature) with attachments.",
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "ACTIVE",
    declCode: "CD-2025-0112",
    declType: "PPE_COMPLIANCE",
    policyName: "PPE Usage Compliance Declaration",
    employeeCode: "EMP-1044",
    employeeName: "Ravi Kumar",
    businessUnit: "Mundra BU",
    department: "Operations",
    location: "Mundra",
    issuedDate: "2025-12-01",
    acceptedDate: "2025-12-01",
    validFrom: "2025-12-01",
    validTo: "2026-11-30",
    signed: "yes",
    signMethod: "Digital",
    attachmentUrl: "/assets/sample-invoice.pdf",
    notes: "Acknowledged PPE rules for site entry.",
  },
  {
    id: 2,
    status: "EXPIRED",
    declCode: "CD-2024-0201",
    declType: "DRUG_ALCOHOL",
    policyName: "Drug & Alcohol Declaration",
    employeeCode: "EMP-0881",
    employeeName: "Anita Sharma",
    businessUnit: "Ahmedabad BU",
    department: "HR",
    location: "Ahmedabad",
    issuedDate: "2024-01-15",
    acceptedDate: "2024-01-15",
    validFrom: "2024-01-15",
    validTo: "2025-01-14",
    signed: "yes",
    signMethod: "Manual",
    attachmentUrl: "",
    notes: "Expired, needs renewal.",
  },
  {
    id: 3,
    status: "REVOKED",
    declCode: "CD-2025-0066",
    declType: "CONFLICT_OF_INTEREST",
    policyName: "Conflict of Interest Declaration",
    employeeCode: "EMP-0902",
    employeeName: "Meera Iyer",
    businessUnit: "Surat BU",
    department: "Admin",
    location: "Surat",
    issuedDate: "2025-06-10",
    acceptedDate: "2025-06-10",
    validFrom: "2025-06-10",
    validTo: "2026-06-09",
    signed: "no",
    signMethod: "—",
    attachmentUrl: "/assets/sample-invoice.pdf",
    notes: "Revoked due to incorrect employee mapping (dummy).",
  },
];

type Tone = "ok" | "warn" | "bad" | "info";
function tonePill(t: Tone) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
}
function statusTone(s?: string): Tone {
  const v = String(s || "").toUpperCase();
  if (v === "ACTIVE") return "ok";
  if (v === "EXPIRED") return "warn";
  if (v === "REVOKED") return "bad";
  return "info";
}
function signedTone(v?: string): Tone {
  const x = String(v || "").toLowerCase();
  return x === "yes" ? "ok" : "warn";
}
function withinRange(dateYmd: string, r: DateRangeValue) {
  const d = String(dateYmd || "").trim();
  if (!d) return true;
  const from = String(r.from || "").trim();
  const to = String(r.to || "").trim();
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}

function DocFrame({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No attachment.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? <iframe src={u} className="w-full h-[80vh] border rounded-none" /> : <img src={u} className="max-w-full border rounded-none" />;
}

function DeclarationCard({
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

  const code = String((row as any).declCode || "—");
  const type = String((row as any).declType || "—");
  const policy = String((row as any).policyName || "—");
  const emp = String((row as any).employeeName || "—");
  const empCode = String((row as any).employeeCode || "—");
  const bu = String((row as any).businessUnit || "—");
  const dept = String((row as any).department || "—");
  const loc = String((row as any).location || "—");
  const st = String((row as any).status || "—");
  const signed = String((row as any).signed || "no");
  const signMethod = String((row as any).signMethod || "—");
  const issued = String((row as any).issuedDate || "—");
  const accepted = String((row as any).acceptedDate || "—");
  const vf = String((row as any).validFrom || "—");
  const vt = String((row as any).validTo || "—");
  const notes = String((row as any).notes || "");

  const StatusIcon = st.toUpperCase() === "ACTIVE" ? BadgeCheck : st.toUpperCase() === "REVOKED" ? BadgeX : ShieldAlert;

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
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground flex-wrap">
            <span className="border px-2 py-[2px] rounded-none bg-[hsl(var(--background))]">
              S.No: <span className="text-foreground font-medium">{index + 1}</span>
            </span>

            <span className="font-semibold text-foreground">{code}</span>

            <span className={cn("border px-2 py-[2px] rounded-none", tonePill(statusTone(st)))}>
              <span className="inline-flex items-center gap-1">
                <StatusIcon className="w-4 h-4" /> {st}
              </span>
            </span>

            <span className={cn("border px-2 py-[2px] rounded-none", tonePill(signedTone(signed)))}>
              <span className="inline-flex items-center gap-1">
                <ClipboardCheck className="w-4 h-4" /> Signed: {signed.toLowerCase() === "yes" ? "Yes" : "No"}
              </span>
            </span>

            <span className="border px-2 py-[2px] rounded-none text-[11px]">{type}</span>
          </div>

          <div className="text-[13px] font-semibold truncate">{policy}</div>

          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <UserRound className="w-4 h-4" />
            <span className="truncate">
              {emp} <span className="text-muted-foreground">({empCode})</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="View attachment" onClick={() => onViewDoc(row)}>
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

            <IconButton danger title="Revoke" onClick={() => onRowAction("revoke", row)}>
              <ShieldAlert className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete" onClick={() => onRowAction("delete", row)}>
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span className="border px-2 py-[2px] rounded-none text-[11px] text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" />
            {signMethod}
          </span>
        </div>
      </div>

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-[12px]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span>
              BU: <span className="text-foreground font-medium">{bu}</span>
              <span className="text-muted-foreground"> • Dept: </span>
              <span className="text-foreground font-medium">{dept}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>
              Location: <span className="text-foreground font-medium">{loc}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Issued: <span className="text-foreground font-medium">{issued}</span>
              <span className="text-muted-foreground"> • Accepted: </span>
              <span className="text-foreground font-medium">{accepted}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Valid: <span className="text-foreground font-medium">{vf}</span>
              <span className="text-muted-foreground"> → </span>
              <span className="text-foreground font-medium">{vt}</span>
            </span>
          </div>

          {notes ? (
            <div className="flex items-start gap-2 text-muted-foreground">
              <Info className="w-4 h-4 mt-[2px]" />
              <span className="line-clamp-2">{notes}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-3 pt-2 border-t text-[11px] text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">{code} • {policy}</span>
          <span className="whitespace-nowrap">
            Status: <span className="text-foreground font-medium">{st}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DeclarationsGrid({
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
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "EXPIRED" | "REVOKED">("ALL");
  const [type, setType] = useState<string>("ALL");
  const [signed, setSigned] = useState<"ALL" | "YES" | "NO">("ALL");
  const [bu, setBu] = useState<string>("ALL");
  const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" });

  const [openDoc, setOpenDoc] = useState(false);
  const [docRow, setDocRow] = useState<RowData | null>(null);

  const typeOptions = useMemo(
    () => [
      { label: "All Types", value: "ALL" },
      { label: "PPE Compliance", value: "PPE_COMPLIANCE" },
      { label: "Drug & Alcohol", value: "DRUG_ALCOHOL" },
      { label: "Conflict of Interest", value: "CONFLICT_OF_INTEREST" },
      { label: "Safety Training", value: "SAFETY_TRAINING" },
    ],
    []
  );

  const buOptions = useMemo(
    () => [
      { label: "All Business Units", value: "ALL" },
      { label: "Mundra BU", value: "Mundra BU" },
      { label: "Ahmedabad BU", value: "Ahmedabad BU" },
      { label: "Surat BU", value: "Surat BU" },
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const st = String((r as any).status || "").toUpperCase();
      const tp = String((r as any).declType || "");
      const sgn = String((r as any).signed || "").toLowerCase();
      const rowBu = String((r as any).businessUnit || "");
      const validTo = String((r as any).validTo || "");

      if (status !== "ALL" && st !== status) return false;
      if (type !== "ALL" && tp !== type) return false;
      if (signed !== "ALL" && (signed === "YES" ? sgn !== "yes" : sgn !== "no")) return false;
      if (bu !== "ALL" && rowBu !== bu) return false;

      // date range applied on validTo (renewal planning)
      if (!withinRange(validTo, range)) return false;

      if (!q) return true;

      const hay = [
        (r as any).declCode,
        (r as any).declType,
        (r as any).policyName,
        (r as any).employeeName,
        (r as any).employeeCode,
        (r as any).businessUnit,
        (r as any).department,
        (r as any).location,
        (r as any).issuedDate,
        (r as any).acceptedDate,
        (r as any).validFrom,
        (r as any).validTo,
        (r as any).status,
        (r as any).signed,
        (r as any).signMethod,
        (r as any).notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, type, signed, bu, range]);

  const filterLabel = `${status === "ALL" ? "All" : status} • ${type === "ALL" ? "All Types" : type} • ${
    signed === "ALL" ? "All Signed" : signed
  } • ${bu === "ALL" ? "All BU" : bu}`;

  useEffect(() => {
    onListContextChange?.(filtered, filterLabel);
  }, [filtered, filterLabel, onListContextChange]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code, employee, policy, BU…"
                className="bg-transparent outline-none text-[12px] w-[340px] max-w-[70vw]"
              />
            </div>

            <div className="flex items-center gap-1">
              {(["ALL", "ACTIVE", "EXPIRED", "REVOKED"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setStatus(k)}
                  className={cn(
                    "border px-3 py-1 text-[12px] bg-[hsl(var(--background))] rounded-none",
                    status === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                  )}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
              <div className="text-[11px] text-muted-foreground">Type:</div>
              <div className="min-w-[220px]">
                <SmartSelect
                  type="single"
                  value={type}
                  options={typeOptions}
                  placeholder="Select type"
                  onChange={(v) => setType(String(v || "ALL"))}
                />
              </div>
            </div>

            <div className="flex items-center gap-1">
              {(["ALL", "YES", "NO"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSigned(k)}
                  className={cn(
                    "border px-3 py-1 text-[12px] bg-[hsl(var(--background))] rounded-none",
                    signed === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                  )}
                >
                  SIGNED {k}
                </button>
              ))}
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
              <div className="text-[11px] text-muted-foreground">Valid To:</div>
              <div className="border-l pl-2">
                <SmartDatePicker mode="range" value={range} placeholder="Select range" onChange={(v) => setRange(v as any)} />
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

              <IconButton title="PDF" onClick={() => onRequestListPdf?.(filtered, filterLabel)}>
                <FileText className="w-4 h-4" />
              </IconButton>
            </div>
          </div>

          <p className="text-[12px] text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filtered.length}</span> records.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData, idx: number) => {
            const active = selectedRow && selectedRow.id === r.id;
            return (
              <DeclarationCard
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

      <SmartDrawer
        open={openDoc}
        onOpenChange={setOpenDoc}
        title="Attachment"
        subtitle={docRow ? `${String((docRow as any).declCode || "")} • ${String((docRow as any).policyName || "")}` : ""}
        width={980}
      >
        <DocFrame url={String((docRow as any)?.attachmentUrl || "")} />
      </SmartDrawer>
    </div>
  );
}

(DeclarationsGrid as any).formMeta = declarationsGridMeta;
