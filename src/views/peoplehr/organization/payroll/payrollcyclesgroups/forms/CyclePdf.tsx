"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import {
  CalendarDays,
  Layers,
  Users,
  FileText,
} from "lucide-react";

export default function CyclePdf({
  row,
  onClose,
}: {
  row?: any | null;
  onClose?: () => void;
}) {
  const cycle = row || {
    cycleName: "JAN-2025",
    period: "01 Jan 2025 → 31 Jan 2025",
    status: "Open",
    groups: [
      { id: 1, name: "Staff Group", employees: 120 },
      { id: 2, name: "Manager Group", employees: 45 },
      { id: 3, name: "Worker Group", employees: 200 },
    ],
    remarks: "Cycle auto-created for monthly payroll processing.",
  };

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[hsl(var(--background))] flex flex-col gap-4">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base md:text-lg font-semibold">
            Payroll Cycle – {cycle.cycleName}
          </h1>
          <p className="text-xs text-muted-foreground">
            Printable summary of payroll period and assigned groups.
          </p>
        </div>

        <Button variant="outline" onClick={onClose} className="h-8 px-3">
          Close
        </Button>
      </div>

      {/* MAIN CARD */}
      <Card className="p-6 border space-y-6">

        {/* SECTION 1 — CYCLE DETAILS */}
        <section>
          <h2 className="text-sm font-semibold mb-2">Cycle Details</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-muted-foreground" />
              <span>
                <span className="font-medium">Period: </span>
                {cycle.period}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span>
                <span className="font-medium">Status: </span>
                {cycle.status}
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 2 — ASSIGNED GROUPS */}
        <section>
          <h2 className="text-sm font-semibold mb-2">Assigned Payroll Groups</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {cycle.groups.map((grp: any) => (
              <Card key={grp.id} className="p-4 border bg-[hsl(var(--card))] flex flex-col text-xs">

                <div className="font-semibold mb-1">{grp.name}</div>

                <div className="flex items-center gap-1 text-muted-foreground">
                  <Users className="w-3 h-3" />
                  {grp.employees} employees
                </div>

              </Card>
            ))}
          </div>
        </section>

        {/* SECTION 3 — SUMMARY */}
        <section>
          <h2 className="text-sm font-semibold mb-2">Summary</h2>

          <div className="space-y-1 text-xs">
            <div>
              Total Groups:{" "}
              <span className="font-semibold">{cycle.groups.length}</span>
            </div>

            <div>
              Total Employees:{" "}
              <span className="font-semibold">
                {cycle.groups.reduce(
                  (sum: number, g: any) => sum + g.employees,
                  0
                )}
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 4 — REMARKS */}
        {cycle.remarks && (
          <section>
            <h2 className="text-sm font-semibold mb-2">Remarks</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {cycle.remarks}
            </p>
          </section>
        )}
      </Card>
    </div>
  );
}
