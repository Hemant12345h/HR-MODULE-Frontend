"use client";

import React, { useMemo } from "react";

export default function PeopleHRMyFocus({
  onOpen,
}: {
  onOpen?: (payload: { title: string; subtitle?: string }) => void;
}) {
  const today = useMemo(
    () => [
      { id: "T-11", title: "Approve leave: Rahul (2 days)", meta: "Due in 3h" },
      { id: "T-12", title: "Confirm probation: 3 employees", meta: "Due today" },
      { id: "T-13", title: "Payroll inputs missing: 5 employees", meta: "Due today" },
    ],
    []
  );

  const upcoming = useMemo(
    () => [
      { id: "U-1", title: "Joining: UI Engineer", meta: "Tomorrow" },
      { id: "U-2", title: "Visa expiry review: 2 employees", meta: "In 12 days" },
      { id: "U-3", title: "Contract renewals: 6 employees", meta: "In 18 days" },
    ],
    []
  );

  return (
    <div className="border bg-[hsl(var(--card))]">
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">My Focus</div>
        <div className="text-[10px] text-muted-foreground">
          What needs your attention now
        </div>
      </div>

      <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="border">
          <div className="px-2 py-2 border-b">
            <div className="text-[11px] font-semibold">Today</div>
          </div>
          <div className="p-2 space-y-2">
            {today.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => onOpen?.({ title: x.title, subtitle: x.meta })}
                className="w-full border px-2 py-2 text-left hover:border-[hsl(var(--primary))] transition-colors"
              >
                <div className="text-[11px] font-semibold">{x.title}</div>
                <div className="text-[10px] text-muted-foreground mt-1">
                  {x.id} • {x.meta}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="border">
          <div className="px-2 py-2 border-b">
            <div className="text-[11px] font-semibold">Upcoming</div>
          </div>
          <div className="p-2 space-y-2">
            {upcoming.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => onOpen?.({ title: x.title, subtitle: x.meta })}
                className="w-full border px-2 py-2 text-left hover:border-[hsl(var(--primary))] transition-colors"
              >
                <div className="text-[11px] font-semibold">{x.title}</div>
                <div className="text-[10px] text-muted-foreground mt-1">
                  {x.id} • {x.meta}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
