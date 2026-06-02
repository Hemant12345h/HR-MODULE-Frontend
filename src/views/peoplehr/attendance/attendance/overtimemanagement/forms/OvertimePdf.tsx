"use client";

import React from "react";
import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";
import { minsToHHMM, computeActualOT } from "./overtime.data";

export default function OvertimePdf({
  title = "Overtime",
  rows,
  filterLabel,
  onClose,
}: {
  title?: string;
  rows: RowData[];
  filterLabel?: string;
  onClose?: () => void;
}) {
  const org = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "PeopleHR • Attendance",
    address: "Corporate Tower, Agra, UP",
    contact: "welcome@saidam.com • www.saidam.com",
  };

  return (
    <PdfViewer title={title} onClose={onClose}>
      <Card className="p-10 max-w-5xl mx-auto bg-white text-black shadow-lg print:shadow-none rounded-none">
        <header className="flex justify-between items-center border-b pb-5">
          <img src={org.orgLogo} className="h-16" />
          <div className="text-right">
            <div className="text-xl font-bold">{org.orgName}</div>
            <div className="text-sm text-gray-600">{org.tagline}</div>
            <div className="mt-2 text-sm">{org.address}</div>
            <div className="text-sm">{org.contact}</div>
          </div>
        </header>

        <section className="mt-6">
          <h2 className="text-lg font-bold">Overtime Report</h2>
          <p className="text-sm text-gray-700 mt-1">Filter: {filterLabel || "All"}</p>
        </section>

        <table className="w-full mt-6 border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 text-left">S.No</th>
              <th className="border px-3 py-2 text-left">Request</th>
              <th className="border px-3 py-2 text-left">Employee</th>
              <th className="border px-3 py-2 text-left">Date</th>
              <th className="border px-3 py-2 text-left">Window</th>
              <th className="border px-3 py-2 text-left">Requested</th>
              <th className="border px-3 py-2 text-left">Actual</th>
              <th className="border px-3 py-2 text-left">Approved</th>
              <th className="border px-3 py-2 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r, idx) => {
              const actual = computeActualOT(Number((r as any).actualWorkMins || 0));
              return (
                <tr key={String((r as any).id || idx)}>
                  <td className="border px-3 py-2">{idx + 1}</td>
                  <td className="border px-3 py-2">{String((r as any).requestNo || (r as any).id || "—")}</td>
                  <td className="border px-3 py-2">
                    <div className="font-semibold">{String((r as any).empName || "—")}</div>
                    <div className="text-gray-600">{String((r as any).empCode || "—")} • {String((r as any).team || "—")}</div>
                  </td>
                  <td className="border px-3 py-2">{String((r as any).date || "—")}</td>
                  <td className="border px-3 py-2">{String((r as any).fromTime || "—")} → {String((r as any).toTime || "—")}</td>
                  <td className="border px-3 py-2">{minsToHHMM(Number((r as any).requestedMins || 0))}</td>
                  <td className="border px-3 py-2">{minsToHHMM(actual)}</td>
                  <td className="border px-3 py-2">{minsToHHMM(Number((r as any).approvedMins || 0))}</td>
                  <td className="border px-3 py-2">{String((r as any).status || "—").toUpperCase()}</td>
                </tr>
              );
            })}

            {!rows.length ? (
              <tr>
                <td className="border px-3 py-6 text-center text-gray-600" colSpan={9}>
                  No data
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <footer className="mt-10 pt-4 border-t text-xs text-gray-600 flex justify-between">
          <div>Generated on: {new Date().toLocaleString()}</div>
          <div>Page 1</div>
        </footer>
      </Card>
    </PdfViewer>
  );
}
