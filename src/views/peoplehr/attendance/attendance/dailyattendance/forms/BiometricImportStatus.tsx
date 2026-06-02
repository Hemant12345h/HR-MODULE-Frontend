"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Fingerprint, Server, RefreshCw, AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";
import { DUMMY_BIO_DEVICES, DUMMY_BIO_IMPORTS, DUMMY_DAILY } from "./dailyAttendance.data";

export const biometricMeta = {
  title: "Biometric Import Status",
  subtitle: "Device health + import batches + punch exceptions list (when integrated).",
};

export default function BiometricImportStatus({
  onOpenException,
}: {
  onOpenException?: (row: RowData) => void;
}) {
  const [onlyBioIssues, setOnlyBioIssues] = useState(false);

  // ✅ integration points (replace with your API)
  const syncNow = async () => {
    toast.info("Trigger biometric import (dummy).");
    // await apiBiometricSync({ date })
  };

  const bioExceptions = useMemo(() => {
    const rows = DUMMY_DAILY.filter((r) => {
      const ex = ((r as any).exceptions || []) as string[];
      const hasBio = String((r as any).source || "") === "Biometric";
      const bioImported = !!(r as any).bioImported;
      const bioIssue = hasBio && !bioImported;
      const exBio = ex.some((x) => x.toLowerCase().includes("punch") || x.toLowerCase().includes("bio"));
      return onlyBioIssues ? bioIssue || exBio : ex.length;
    });
    return rows;
  }, [onlyBioIssues]);

  return (
    <div className="w-full h-full p-3 md:p-4">
      <div className="max-w-6xl mx-auto flex flex-col gap-3">
        <div className="border bg-[hsl(var(--card))] p-3 rounded-none flex items-center justify-between gap-2">
          <div className="text-[13px] font-semibold inline-flex items-center gap-2">
            <Fingerprint className="w-4 h-4" />
            Devices & Imports
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyBioIssues((p) => !p)}
              className={cn("border px-2 py-[3px] text-[11px] rounded-none", onlyBioIssues ? "bg-amber-500/10 border-amber-600 text-amber-700 dark:text-amber-400" : "bg-[hsl(var(--background))]")}
            >
              Show biometric issues only
            </button>

            <button onClick={syncNow} className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Sync now
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-6 border bg-[hsl(var(--card))] rounded-none overflow-hidden">
            <div className="px-3 py-2 border-b text-[12px] font-semibold inline-flex items-center gap-2">
              <Server className="w-4 h-4" />
              Devices
            </div>
            <div className="p-3">
              <table className="w-full text-xs border">
                <thead className="bg-[hsl(var(--background))]">
                  <tr className="border-b">
                    <th className="text-left font-semibold p-2">Device</th>
                    <th className="text-left font-semibold p-2">Site</th>
                    <th className="text-left font-semibold p-2">Last Seen</th>
                    <th className="text-left font-semibold p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {DUMMY_BIO_DEVICES.map((d) => (
                    <tr key={d.deviceId} className="border-b">
                      <td className="p-2 font-medium">{d.deviceId}</td>
                      <td className="p-2">{d.site}</td>
                      <td className="p-2 text-muted-foreground">{d.lastSeen}</td>
                      <td className="p-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]",
                          d.status === "online" ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5" : "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5"
                        )}>
                          {d.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!DUMMY_BIO_DEVICES.length ? (
                    <tr><td colSpan={4} className="p-6 text-center text-xs text-muted-foreground">No devices</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 border bg-[hsl(var(--card))] rounded-none overflow-hidden">
            <div className="px-3 py-2 border-b text-[12px] font-semibold">Import Batches</div>
            <div className="p-3">
              <table className="w-full text-xs border">
                <thead className="bg-[hsl(var(--background))]">
                  <tr className="border-b">
                    <th className="text-left font-semibold p-2">Batch</th>
                    <th className="text-left font-semibold p-2">Time</th>
                    <th className="text-left font-semibold p-2">Records</th>
                    <th className="text-left font-semibold p-2">Failed</th>
                    <th className="text-left font-semibold p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {DUMMY_BIO_IMPORTS.map((b) => (
                    <tr key={b.batchId} className="border-b">
                      <td className="p-2 font-medium">{b.batchId}</td>
                      <td className="p-2 text-muted-foreground">{b.at}</td>
                      <td className="p-2">{b.records}</td>
                      <td className="p-2">{b.failed}</td>
                      <td className="p-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]",
                          b.status === "success" ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5"
                          : b.status === "partial" ? "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5"
                          : "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5"
                        )}>
                          {String(b.status).toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!DUMMY_BIO_IMPORTS.length ? (
                    <tr><td colSpan={5} className="p-6 text-center text-xs text-muted-foreground">No imports</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden">
          <div className="px-3 py-2 border-b text-[12px] font-semibold inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Exceptions List
          </div>

          <div className="p-3">
            <table className="w-full text-xs border">
              <thead className="bg-[hsl(var(--background))]">
                <tr className="border-b">
                  <th className="text-left font-semibold p-2">Employee</th>
                  <th className="text-left font-semibold p-2">Source</th>
                  <th className="text-left font-semibold p-2">Biometric</th>
                  <th className="text-left font-semibold p-2">Exception</th>
                  <th className="text-left font-semibold p-2 w-[120px]">Open</th>
                </tr>
              </thead>
              <tbody>
                {bioExceptions.map((r) => {
                  const ex = ((r as any).exceptions || []) as string[];
                  return (
                    <tr key={String((r as any).id)} className="border-b">
                      <td className="p-2">
                        <div className="font-semibold text-[12px]">{String((r as any).empName)}</div>
                        <div className="text-[11px] text-muted-foreground">{String((r as any).empCode)} • {String((r as any).team)}</div>
                      </td>
                      <td className="p-2">{String((r as any).source || "—")}</td>
                      <td className="p-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]",
                          (r as any).bioImported ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5" : "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5"
                        )}>
                          {(r as any).bioImported ? "Imported" : "Missing"}
                        </span>
                      </td>
                      <td className="p-2 text-muted-foreground">{ex.join(", ") || "—"}</td>
                      <td className="p-2">
                        <button onClick={() => onOpenException?.(r)} className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none">
                          Timeline
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {!bioExceptions.length ? (
                  <tr><td colSpan={5} className="p-6 text-center text-xs text-muted-foreground">No exceptions</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="text-[11px] text-muted-foreground">
          ✅ Replace DUMMY_* with API calls: imports/devices/exceptions by date + site.
        </div>
      </div>
    </div>
  );
}
