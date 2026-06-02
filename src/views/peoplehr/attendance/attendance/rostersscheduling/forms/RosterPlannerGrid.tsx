"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import {
  Search,
  SquarePlus,
  Copy,
  Pencil,
  Info,
  BadgeCheck,
  BadgeX,
  MapPin,
  UsersRound,
  FileText,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

export const rosterPlannerMeta = {
  title: "Rosters & Scheduling",
  subtitle:
    "Build rosters (team/employee) by period, manage versions, publish and track changes.",
};

export const BUS = ["Corporate", "Operations", "Manufacturing"];
export const SITES = ["Ahmedabad", "Mundra", "Surat", "Pune"];
export const TEAMS = [
  {
    code: "CORP-ADM",
    name: "Corporate Admin",
    bu: "Corporate",
    site: "Ahmedabad",
  },
  { code: "OPS-SEC", name: "Ops Security", bu: "Operations", site: "Mundra" },
  { code: "MFG-A", name: "MFG Line A", bu: "Manufacturing", site: "Surat" },
];
export const EMPLOYEES = [
  { code: "E1001", name: "Aarav Patel", bu: "Corporate", site: "Ahmedabad" },
  { code: "E1002", name: "Diya Shah", bu: "Operations", site: "Mundra" },
  { code: "E1003", name: "Kabir Mehta", bu: "Manufacturing", site: "Surat" },
  { code: "E1004", name: "Isha Nair", bu: "Operations", site: "Mundra" },
];

const DUMMY: RowData[] = [
  {
    id: "R-001",
    rosterCode: "ROST-OPS-DEC-01",
    businessUnit: "Operations",
    site: "Mundra",
    targetType: "Team",
    targetCode: "OPS-SEC",
    periodFrom: "2025-12-01",
    periodTo: "2025-12-15",
    template: "6D-1W (Sun Off)",
    status: "draft",
    version: 3,
    lastUpdatedAt: "2025-12-03 16:10",
    updatedBy: "Supervisor",
    notes: "Night coverage added for gate 3.",
  },
  {
    id: "R-002",
    rosterCode: "ROST-CORP-DEC-02",
    businessUnit: "Corporate",
    site: "Ahmedabad",
    targetType: "Employee",
    targetCode: "E1001",
    periodFrom: "2025-12-01",
    periodTo: "2025-12-07",
    template: "5D-2W (Sat/Sun)",
    status: "published",
    version: 1,
    publishedAt: "2025-11-30 18:05",
    updatedBy: "HR",
    notes: "Board meeting week roster.",
  },
];

function pillTone(status: string) {
  if (status === "published")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (status === "draft")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

export default function RosterPlannerGrid({
  onRowAction,
  selectedRow,
  onRequestListPdf,
}: {
  onRowAction: (action: string, row: RowData | null) => void;
  selectedRow?: RowData | null;
  onRequestListPdf?: (rows: RowData[], label: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [bu, setBu] = useState<string>("ALL");
  const [site, setSite] = useState<string>("ALL");
  const [status, setStatus] = useState<"ALL" | "draft" | "published">("ALL");

  const buOptions = useMemo(() => {
    const all = Array.from(
      new Set(
        DUMMY.map((r) => String((r as any).businessUnit || "")).filter(Boolean),
      ),
    );
    return all.length ? all : BUS;
  }, []);

  const siteOptions = useMemo(() => {
    const all = Array.from(
      new Set(DUMMY.map((r) => String((r as any).site || "")).filter(Boolean)),
    );
    return all.length ? all : SITES;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DUMMY.filter((r) => {
      if (bu !== "ALL" && String((r as any).businessUnit || "") !== bu)
        return false;
      if (site !== "ALL" && String((r as any).site || "") !== site)
        return false;
      if (status !== "ALL" && String((r as any).status || "") !== status)
        return false;

      if (!q) return true;
      const hay = [
        (r as any).rosterCode,
        (r as any).businessUnit,
        (r as any).site,
        (r as any).targetType,
        (r as any).targetCode,
        (r as any).template,
        (r as any).notes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [search, bu, site, status]);

  const publishRoster = (row: RowData) => {
    const label = String((row as any).rosterCode || row.id || "");

    showConfirmToast({
      title: "Publish roster?",
      message: `Publish ${label} (version ${(row as any).version || "—"})?`,
      yesLabel: "Yes, publish",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success("Roster published (dummy).");
      },
    });
  };

  const unpublishRoster = (row: RowData) => {
    const label = String((row as any).rosterCode || row.id || "");

    showConfirmToast({
      title: "Unpublish roster?",
      message: `Move ${label} back to Draft?`,
      yesLabel: "Yes, unpublish",
      noLabel: "Cancel",
      onYes: async () => {
        toast.info("Roster moved to Draft (dummy).");
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roster, BU, site, target…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
            />
          </div>

          <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
            <select
              value={bu}
              onChange={(e) => setBu(e.target.value)}
              className="bg-transparent outline-none text-xs"
            >
              <option value="ALL">All BU</option>
              {buOptions.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </div>

          <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
            <select
              value={site}
              onChange={(e) => setSite(e.target.value)}
              className="bg-transparent outline-none text-xs"
            >
              <option value="ALL">All Sites</option>
              {siteOptions.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1">
            {(["ALL", "draft", "published"] as const).map((k) => {
              const on = status === k;
              return (
                <button
                  key={k}
                  onClick={() => setStatus(k)}
                  className={cn(
                    "border px-2 py-[3px] text-[11px] rounded-none",
                    on
                      ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]"
                      : "bg-[hsl(var(--card))]",
                  )}
                >
                  {k === "ALL" ? "All" : k === "draft" ? "Draft" : "Published"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onRowAction("new", null)}
            className="border bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2"
          >
            <SquarePlus className="w-4 h-4" />
            Build roster
          </button>

          <button
            onClick={() =>
              onRequestListPdf?.(
                filtered,
                [bu, site, status].filter((x) => x !== "ALL").join(" • ") ||
                  "All",
              )
            }
            className="border bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
        </div>
      </div>

      <div className="px-3 py-2">
        <p className="text-xs text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          records
        </p>
      </div>

      <div className="px-3 pb-4">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Roster</th>
                <th className="text-left font-semibold p-2">Target</th>
                <th className="text-left font-semibold p-2">Period</th>
                <th className="text-left font-semibold p-2">BU / Site</th>
                <th className="text-left font-semibold p-2">Status</th>
                <th className="text-left font-semibold p-2 w-[210px]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((r, idx) => {
                const isSel =
                  selectedRow && (selectedRow as any).id === (r as any).id;
                const st = String((r as any).status || "draft");
                const targetLabel =
                  String((r as any).targetType || "") === "Team"
                    ? `${String((r as any).targetCode || "—")} (Team)`
                    : `${String((r as any).targetCode || "—")} (Employee)`;

                return (
                  <tr
                    key={String((r as any).id || idx)}
                    className={cn(
                      "border-b hover:bg-[hsl(var(--accent))]/20",
                      isSel && "bg-[hsl(var(--accent))]/30",
                    )}
                    onClick={() => onRowAction("info", r)}
                  >
                    <td className="p-2">{idx + 1}</td>

                    <td className="p-2">
                      <div className="font-semibold text-[12px] truncate">
                        {String((r as any).rosterCode || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        Template: {String((r as any).template || "—")} • v
                        {String((r as any).version || "—")}
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="inline-flex items-center gap-2">
                        <UsersRound className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{targetLabel}</span>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="truncate">
                        {String((r as any).periodFrom || "—")} →{" "}
                        {String((r as any).periodTo || "—")}
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="inline-flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">
                          {String((r as any).businessUnit || "—")} •{" "}
                          {String((r as any).site || "—")}
                        </span>
                      </div>
                    </td>

                    <td className="p-2">
                      <span
                        className={cn(
                          "border px-2 py-[2px] rounded-none text-[11px]",
                          pillTone(st),
                        )}
                      >
                        {st.toUpperCase()}
                      </span>
                    </td>

                    <td className="p-2" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <IconButton
                          title="Info"
                          onClick={() => onRowAction("info", r)}
                        >
                          <Info className="w-4 h-4" />
                        </IconButton>

                        <IconButton
                          title="Edit"
                          onClick={() => onRowAction("edit", r)}
                        >
                          <Pencil className="w-4 h-4" />
                        </IconButton>

                        <IconButton
                          title="Clone"
                          onClick={() => onRowAction("clone", r)}
                        >
                          <Copy className="w-4 h-4" />
                        </IconButton>

                        {st === "draft" ? (
                          <IconButton
                            title="Publish"
                            onClick={() => publishRoster(r)}
                          >
                            <BadgeCheck className="w-4 h-4" />
                          </IconButton>
                        ) : (
                          <IconButton
                            title="Unpublish"
                            onClick={() => unpublishRoster(r)}
                          >
                            <BadgeX className="w-4 h-4" />
                          </IconButton>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!filtered.length ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-6 text-center text-xs text-muted-foreground"
                  >
                    No records.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

(RosterPlannerGrid as any).gridMeta = rosterPlannerMeta;
