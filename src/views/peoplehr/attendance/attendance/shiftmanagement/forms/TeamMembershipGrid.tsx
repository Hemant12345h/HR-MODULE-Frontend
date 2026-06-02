"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import { Search, UsersRound, Building2, MapPin, Info, SquareArrowOutUpRight } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const teamMembershipGridMeta = {
  title: "Team Members",
  subtitle: "Assign employees to teams (effective dates + history).",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    teamCode: "OPS-SEC",
    teamName: "Operations Security Team",
    businessUnit: "Operations",
    site: "Mundra",
    notes: "Site security coverage.",
    members: [
      { empCode: "E-2001", name: "Salman Khan", role: "Supervisor", from: "2025-06-01", to: "" },
      { empCode: "E-2019", name: "Vikas Rao", role: "Guard", from: "2025-06-15", to: "" },
      { empCode: "E-2024", name: "Nisha Verma", role: "Guard", from: "2025-07-01", to: "" },
    ],
    history: [
      { when: "2025-06-01 09:30", title: "Team created", by: "Ops HR", notes: "Initial team setup" },
      { when: "2025-07-01 10:10", title: "Member joined", by: "Ops HR", notes: "E-2024 added" },
    ],
  },
  {
    id: 2,
    teamCode: "CORP-ADM",
    teamName: "Corporate Admin Team",
    businessUnit: "Corporate",
    site: "Ahmedabad",
    notes: "Handles corporate admin tasks.",
    members: [
      { empCode: "E-1007", name: "Meera Iyer", role: "Coordinator", from: "2025-01-01", to: "" },
      { empCode: "E-1012", name: "Amit Shah", role: "Admin Exec", from: "2025-01-01", to: "" },
    ],
    history: [{ when: "2025-01-01 10:00", title: "Team created", by: "HR Admin", notes: "Initial team setup" }],
  },
];

function TeamCard({
  row,
  active,
  onRowAction,
}: {
  row: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const code = String((row as any).teamCode || "—");
  const name = String((row as any).teamName || "—");
  const bu = String((row as any).businessUnit || "—");
  const site = String((row as any).site || "—");
  const notes = String((row as any).notes || "");
  const members = Array.isArray((row as any).members) ? (row as any).members : [];

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("info", row)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground font-semibold">{code}</div>
          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
            <span className="text-muted-foreground">/</span>
            <MapPin className="w-4 h-4" />
            <span className="truncate">{site}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2" onClick={stop}>
          <IconButton title="Manage members" onClick={() => onRowAction("edit", row)}>
            <SquareArrowOutUpRight className="w-4 h-4" />
          </IconButton>

          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <UsersRound className="w-4 h-4" />
            <span>
              Members: <span className="text-foreground font-medium">{members.length}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="px-3 py-3 text-xs">
        {notes ? (
          <div className="flex items-start gap-2 text-muted-foreground">
            <Info className="w-4 h-4 mt-[2px]" />
            <span className="line-clamp-3">{notes}</span>
          </div>
        ) : (
          <div className="text-muted-foreground">No notes.</div>
        )}
      </div>
    </div>
  );
}

export default function TeamMembershipGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows?.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [bu, setBu] = useState<string>("ALL");

  const buOptions = useMemo(() => {
    const all = Array.from(new Set(data.map((r) => String((r as any).businessUnit || "")).filter(Boolean)));
    return all.length ? all : ["Corporate", "Operations", "Manufacturing"];
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      if (bu !== "ALL" && String((r as any).businessUnit || "") !== bu) return false;

      if (!q) return true;
      const hay = [(r as any).teamCode, (r as any).teamName, (r as any).businessUnit, (r as any).site, (r as any).notes]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, bu]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team, BU, site…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
            />
          </div>

          <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
            <select value={bu} onChange={(e) => setBu(e.target.value)} className="bg-transparent outline-none text-xs">
              <option value="ALL">All BU</option>
              {buOptions.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> teams.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r) => {
            const active = !!(selectedRow && selectedRow.id === r.id);
            return <TeamCard key={r.id as React.Key} row={r} active={active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(TeamMembershipGrid as any).formMeta = teamMembershipGridMeta;
