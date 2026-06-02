"use client";

import React, { useMemo } from "react";
import SmartAccordion, { type SmartAccordionItem } from "@/compos/other/SmartAccordion";

export default function PeopleHRActionCenter({
  onOpen,
}: {
  onOpen?: (payload: { title: string; subtitle?: string }) => void;
}) {
  const approvals = useMemo(
    () => [
      { id: "LV-1192", title: "Leave approval: Rahul (2 days)", age: "3h" },
      { id: "CL-441", title: "Claim: Travel reimbursement", age: "1d" },
      { id: "CHG-88", title: "Profile change: Bank details", age: "2d" },
    ],
    []
  );

  const onboarding = useMemo(
    () => [
      { id: "ONB-22", title: "Offer accepted: UI Engineer", age: "1d" },
      { id: "ONB-23", title: "Docs pending: Marine Officer", age: "2d" },
    ],
    []
  );

  const alerts = useMemo(
    () => [
      { id: "AL-9", title: "Visa expiry within 45 days", age: "Today" },
      { id: "AL-4", title: "Contract renewal due within 30 days", age: "Today" },
      { id: "AL-2", title: "Payroll inputs missing (5 employees)", age: "Today" },
    ],
    []
  );

  const comms = useMemo(
    () => [
      { id: "ANN-1", title: "Policy update: Travel claim limits", date: "Sep 12" },
      { id: "ANN-2", title: "Holiday list published (FY)", date: "Sep 02" },
    ],
    []
  );

  const items: SmartAccordionItem[] = [
    {
      id: "approvals",
      header: (
        <div>
          <div className="text-xs font-semibold">Approvals</div>
          <div className="text-[10px] text-muted-foreground">Pending actions for you</div>
        </div>
      ),
      content: (
        <div className="space-y-2">
          {approvals.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onOpen?.({ title: a.title, subtitle: `Age: ${a.age}` })}
              className="border px-2 py-2 w-full text-left hover:border-[hsl(var(--primary))] transition-colors"
            >
              <div className="text-[11px] font-semibold">{a.title}</div>
              <div className="text-[10px] text-muted-foreground mt-1">
                {a.id} • Age: {a.age}
              </div>
            </button>
          ))}
        </div>
      ),
    },
    {
      id: "onboarding",
      header: (
        <div>
          <div className="text-xs font-semibold">Onboarding</div>
          <div className="text-[10px] text-muted-foreground">Joining & documentation</div>
        </div>
      ),
      content: (
        <div className="space-y-2">
          {onboarding.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onOpen?.({ title: a.title, subtitle: `Age: ${a.age}` })}
              className="border px-2 py-2 w-full text-left hover:border-[hsl(var(--primary))] transition-colors"
            >
              <div className="text-[11px] font-semibold">{a.title}</div>
              <div className="text-[10px] text-muted-foreground mt-1">
                {a.id} • Age: {a.age}
              </div>
            </button>
          ))}
        </div>
      ),
    },
    {
      id: "alerts",
      header: (
        <div>
          <div className="text-xs font-semibold">Alerts</div>
          <div className="text-[10px] text-muted-foreground">Compliance / deadlines</div>
        </div>
      ),
      content: (
        <div className="space-y-2">
          {alerts.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onOpen?.({ title: a.title, subtitle: a.age })}
              className="border px-2 py-2 w-full text-left hover:border-[hsl(var(--primary))] transition-colors"
            >
              <div className="text-[11px] font-semibold">{a.title}</div>
              <div className="text-[10px] text-muted-foreground mt-1">
                {a.id} • {a.age}
              </div>
            </button>
          ))}
        </div>
      ),
    },
    {
      id: "comms",
      header: (
        <div>
          <div className="text-xs font-semibold">Announcements</div>
          <div className="text-[10px] text-muted-foreground">HR communications</div>
        </div>
      ),
      content: (
        <div className="space-y-2">
          {comms.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onOpen?.({ title: a.title, subtitle: a.date })}
              className="border px-2 py-2 w-full text-left hover:border-[hsl(var(--primary))] transition-colors"
            >
              <div className="text-[11px] font-semibold">{a.title}</div>
              <div className="text-[10px] text-muted-foreground mt-1">
                {a.id} • {a.date}
              </div>
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="border bg-[hsl(var(--card))] flex flex-col">
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">Action Center</div>
        <div className="text-[10px] text-muted-foreground">
          Approvals • Onboarding • Alerts • Announcements
        </div>
      </div>

      <div className="p-3">
        <SmartAccordion items={items} mode="single" />
      </div>
    </div>
  );
}
