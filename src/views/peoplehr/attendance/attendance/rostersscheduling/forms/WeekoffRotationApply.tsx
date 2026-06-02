"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Repeat2, CalendarClock, UsersRound } from "lucide-react";
import { TEAMS } from "./RosterPlannerGrid";

export const weekoffRotationMeta = {
  title: "Week-off Patterns / Rotation",
  subtitle: "Apply an existing template to a team for an effective period (creates schedule baseline).",
};

const TEMPLATES = [
  { code: "6D-1W", label: "6D-1W (Sun Off)", preview: ["W", "W", "W", "W", "W", "W", "O"] },
  { code: "5D-2W", label: "5D-2W (Sat/Sun)", preview: ["W", "W", "W", "W", "W", "O", "O"] },
  { code: "ROT-4D", label: "Rotation (4D-2O-4D)", preview: ["W", "W", "W", "W", "O", "O", "W"] },
];

export default function WeekoffRotationApply() {
  const [team, setTeam] = useState<string>(TEAMS[0]?.code || "");
  const [tpl, setTpl] = useState<string>(TEMPLATES[0]?.code || "");
  const [from, setFrom] = useState<string>("2025-12-01");
  const [to, setTo] = useState<string>("2025-12-31");

  const selTpl = useMemo(() => TEMPLATES.find((t) => t.code === tpl), [tpl]);
  const selTeam = useMemo(() => TEAMS.find((t) => t.code === team), [team]);

  const apply = () => {
    toast.success("Week-off template applied to team (dummy).");
  };

  return (
    <div className="w-full h-full p-3 md:p-4">
      <div className="max-w-6xl mx-auto flex flex-col gap-3">
        <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
          <div className="text-[13px] font-semibold flex items-center gap-2">
            <Repeat2 className="w-4 h-4" />
            Apply template
          </div>

          <div className="mt-3 grid grid-cols-12 gap-2">
            <div className="col-span-12 md:col-span-4 border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1 flex items-center gap-2">
                <UsersRound className="w-4 h-4" />
                Team
              </div>
              <select value={team} onChange={(e) => setTeam(e.target.value)} className="bg-transparent outline-none text-xs w-full">
                {TEAMS.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} • {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-12 md:col-span-4 border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Template</div>
              <select value={tpl} onChange={(e) => setTpl(e.target.value)} className="bg-transparent outline-none text-xs w-full">
                {TEMPLATES.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-6 md:col-span-2 border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1 flex items-center gap-2">
                <CalendarClock className="w-4 h-4" />
                From
              </div>
              <input value={from} onChange={(e) => setFrom(e.target.value)} type="date" className="bg-transparent outline-none text-xs w-full" />
            </div>

            <div className="col-span-6 md:col-span-2 border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">To</div>
              <input value={to} onChange={(e) => setTo(e.target.value)} type="date" className="bg-transparent outline-none text-xs w-full" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
            <Button variant="outline" className="rounded-none" onClick={() => toast.info("Preview only (dummy).")}>
              Preview
            </Button>
            <Button className="rounded-none" onClick={apply}>
              Apply
            </Button>
          </div>
        </div>

        <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
          <div className="text-[13px] font-semibold">Preview</div>

          <div className="mt-2 text-xs text-muted-foreground">
            Team: <span className="text-foreground font-medium">{selTeam ? `${selTeam.code} • ${selTeam.name}` : "—"}</span>
            <span className="mx-2">•</span>
            Period: <span className="text-foreground font-medium">{from} → {to}</span>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
              <div key={d} className="border bg-[hsl(var(--background))] p-2 rounded-none">
                <div className="text-[11px] text-muted-foreground">{d}</div>
                <div
                  className={cn(
                    "mt-1 inline-flex px-2 py-[2px] border rounded-none text-[11px]",
                    selTpl?.preview?.[i] === "O" ? "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5" : "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5"
                  )}
                >
                  {selTpl?.preview?.[i] === "O" ? "OFF" : "WORK"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

(WeekoffRotationApply as any).pageMeta = weekoffRotationMeta;
