"use client";

import React, { useMemo } from "react";

export default function PeopleHRRecentActivity({
  onOpen,
}: {
  onOpen?: (payload: { title: string; subtitle?: string }) => void;
}) {
  const activity = useMemo(
    () => [
      { id: "A-901", title: "Bank details updated: Employee #1044", meta: "2h ago • Verified" },
      { id: "A-902", title: "Offer released: ONB-23 (Marine Officer)", meta: "1d ago • Sent" },
      { id: "A-903", title: "Leave approved: LV-1192", meta: "1d ago • Manager" },
      { id: "A-904", title: "Policy published: Travel claim limits", meta: "3d ago • HR" },
    ],
    []
  );

  return (
    <div className="border bg-[hsl(var(--card))]">
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">Recent Activity</div>
        <div className="text-[10px] text-muted-foreground">
          Audit-style feed (changes, approvals, onboarding, policies)
        </div>
      </div>

      <div className="p-3 space-y-2">
        {activity.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onOpen?.({ title: a.title, subtitle: a.meta })}
            className="w-full border px-2 py-2 text-left hover:border-[hsl(var(--primary))] transition-colors"
          >
            <div className="text-[11px] font-semibold">{a.title}</div>
            <div className="text-[10px] text-muted-foreground mt-1">
              {a.id} • {a.meta}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
