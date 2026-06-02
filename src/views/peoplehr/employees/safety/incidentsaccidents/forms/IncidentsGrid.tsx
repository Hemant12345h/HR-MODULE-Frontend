// peoplehr/employees/safety/incidentsaccidents/forms/IncidentsGrid.tsx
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
  Ban,
  Building2,
  MapPin,
  CalendarClock,
  ShieldAlert,
  ShieldCheck,
  Siren,
  UserRound,
  Gauge,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker, { type DateRangeValue } from "@/compos/other/SmartDatePicker";
import SmartSelect from "@/compos/other/SmartSelect";

export const incidentsGridMeta = {
  title: "Incidents & Accidents",
  subtitle: "Report, investigate and close safety incidents with attachments and corrective actions.",
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "OPEN",
    incidentCode: "INC-2025-0012",
    incidentTitle: "Slip near warehouse entrance",
    businessUnit: "Mundra BU",
    department: "Operations",
    location: "Mundra",
    incidentType: "INCIDENT",
    category: "SLIP_TRIP_FALL",
    severity: "MEDIUM",
    incidentDate: "2025-12-18",
    incidentTime: "09:40",
    reportedBy: "Ravi Kumar",
    injuredCount: 1,
    propertyDamage: "no",
    docUrl: "/assets/sample-invoice.pdf",
    notes: "Minor ankle sprain (dummy).",
  },
  {
    id: 2,
    status: "CLOSED",
    incidentCode: "ACC-2025-0007",
    incidentTitle: "Forklift hit pallet rack",
    businessUnit: "Ahmedabad BU",
    department: "Warehouse",
    location: "Ahmedabad",
    incidentType: "ACCIDENT",
    category: "VEHICLE",
    severity: "HIGH",
    incidentDate: "2025-11-29",
    incidentTime: "17:15",
    reportedBy: "Store Keeper",
    injuredCount: 0,
    propertyDamage: "yes",
    docUrl: "/assets/sample-invoice.pdf",
    notes: "Rack repaired; driver retrained (dummy).",
  },
  {
    id: 3,
    status: "OPEN",
    incidentCode: "NM-2025-0033",
    incidentTitle: "Near miss: loose cable in hallway",
    businessUnit: "Surat BU",
    department: "Admin",
    location: "Surat",
    incidentType: "NEAR_MISS",
    category: "HOUSEKEEPING",
    severity: "LOW",
    incidentDate: "2025-12-20",
    incidentTime: "12:05",
    reportedBy: "Meera Iyer",
    injuredCount: 0,
    propertyDamage: "no",
    docUrl: "",
    notes: "Cable fixed immediately (dummy).",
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
  if (v === "OPEN") return "warn";
  if (v === "CLOSED") return "ok";
  if (v === "ARCHIVED") return "info";
  return "info";
}
function severityTone(s?: string): Tone {
  const v = String(s || "").toUpperCase();
  if (v === "CRITICAL") return "bad";
  if (v === "HIGH") return "bad";
  if (v === "MEDIUM") return "warn";
  if (v === "LOW") return "ok";
  return "info";
}
function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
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

function IncidentCard({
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

  const code = String((row as any).incidentCode || "—");
  const title = String((row as any).incidentTitle || "—");
  const bu = String((row as any).businessUnit || "—");
  const dept = String((row as any).department || "—");
  const loc = String((row as any).location || "—");
  const type = String((row as any).incidentType || "—");
  const cat = String((row as any).category || "—");
  const sev = String((row as any).severity || "—");
  const status = String((row as any).status || "—");
  const dt = String((row as any).incidentDate || "—");
  const tm = String((row as any).incidentTime || "—");
  const rep = String((row as any).reportedBy || "—");
  const inj = Number((row as any).injuredCount || 0);
  const pd = String((row as any).propertyDamage || "no");
  const notes = String((row as any).notes || "");

  const st = statusTone(status);
  const sv = severityTone(sev);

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

            <span className={cn("border px-2 py-[2px] rounded-none", tonePill(st))}>
              {status}
            </span>

            <span className={cn("border px-2 py-[2px] rounded-none", tonePill(sv))}>
              {sev}
            </span>

            {pd.toLowerCase() === "yes" ? (
              <span className="border px-2 py-[2px] rounded-none text-[11px]">
                Property Damage
              </span>
            ) : null}
          </div>

          <div className="text-[13px] font-semibold truncate">{title}</div>

          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">
              {bu} • Dept: <span className="text-foreground font-medium">{dept}</span>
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

            <IconButton title="Close" onClick={() => onRowAction("close", row)}>
              {status.toUpperCase() === "CLOSED" ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            </IconButton>

            <IconButton danger title="Delete" onClick={() => onRowAction("delete", row)}>
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span className="border px-2 py-[2px] rounded-none text-[11px] text-muted-foreground flex items-center gap-1">
            <Siren className="w-4 h-4" />
            {type} • {cat}
          </span>
        </div>
      </div>

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-[12px]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>
              Location: <span className="text-foreground font-medium">{loc}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              When: <span className="text-foreground font-medium">{dt}</span>
              <span className="text-muted-foreground"> • </span>
              <span className="text-foreground font-medium">{tm || "—"}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <UserRound className="w-4 h-4" />
            <span>
              Reported by: <span className="text-foreground font-medium">{rep}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Gauge className="w-4 h-4" />
            <span>
              Injured: <span className="text-foreground font-medium">{inj}</span>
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
          <span className="truncate">{code} • {title}</span>
          <span className="whitespace-nowrap">
            Status: <span className="text-foreground font-medium">{status}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function IncidentsGrid({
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
  const [status, setStatus] = useState<"ALL" | "OPEN" | "CLOSED" | "ARCHIVED">("ALL");
  const [severity, setSeverity] = useState<"ALL" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("ALL");
  const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [bu, setBu] = useState<string>("ALL");

  const [openDoc, setOpenDoc] = useState(false);
  const [docRow, setDocRow] = useState<RowData | null>(null);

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
      const sv = String((r as any).severity || "").toUpperCase();
      const dt = String((r as any).incidentDate || "");

      if (status !== "ALL" && st !== status) return false;
      if (severity !== "ALL" && sv !== severity) return false;

      const rowBu = String((r as any).businessUnit || "");
      if (bu !== "ALL" && rowBu !== bu) return false;

      if (!withinRange(dt, range)) return false;

      if (!q) return true;

      const hay = [
        (r as any).incidentCode,
        (r as any).incidentTitle,
        (r as any).businessUnit,
        (r as any).department,
        (r as any).location,
        (r as any).incidentType,
        (r as any).category,
        (r as any).severity,
        (r as any).status,
        (r as any).reportedBy,
        (r as any).notes,
        (r as any).incidentDate,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, severity, range, bu]);

  const filterLabel = `${status === "ALL" ? "All" : status} • ${severity === "ALL" ? "All Sev" : severity} • ${bu === "ALL" ? "All BU" : bu}`;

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
                placeholder="Search code, title, location, reporter…"
                className="bg-transparent outline-none text-[12px] w-[340px] max-w-[70vw]"
              />
            </div>

            <div className="flex items-center gap-1">
              {(["ALL", "OPEN", "CLOSED", "ARCHIVED"] as const).map((k) => (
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

            <div className="flex items-center gap-1">
              {(["ALL", "LOW", "MEDIUM", "HIGH", "CRITICAL"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSeverity(k)}
                  className={cn(
                    "border px-3 py-1 text-[12px] bg-[hsl(var(--background))] rounded-none",
                    severity === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                  )}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2">
              <div className="text-[11px] text-muted-foreground">Date:</div>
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
              <IconButton title="PDF" onClick={() => onRequestListPdf?.(filtered, filterLabel)}>
                <FileText className="w-4 h-4" />
              </IconButton>
            </div>
          </div>

          <p className="text-[12px] text-muted-foreground">
            Today: <span className="text-foreground font-medium">{ymdToday()}</span> • Showing{" "}
            <span className="font-medium text-foreground">{filtered.length}</span> records.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData, idx: number) => {
            const active = selectedRow && selectedRow.id === r.id;
            return (
              <IncidentCard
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
        subtitle={
          docRow ? `${String((docRow as any).incidentCode || "")} • ${String((docRow as any).incidentTitle || "")}` : ""
        }
        width={980}
      >
        <DocFrame url={String((docRow as any)?.docUrl || "")} />
      </SmartDrawer>
    </div>
  );
}

(IncidentsGrid as any).formMeta = incidentsGridMeta;
