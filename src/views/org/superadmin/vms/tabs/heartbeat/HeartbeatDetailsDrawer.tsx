// src/views/org/superadmin/vms/tabs/heartbeat/HeartbeatDetailsDrawer.tsx

"use client";

import React from "react";
import SmartDrawer from "@/compos/other/SmartDrawer";
import type {
  HeartbeatDetailRow,
  HeartbeatGroupedRow,
  HeartbeatPendingRow,
  HeartbeatLabelValue,
} from "./heartbeat.types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: HeartbeatDetailRow | HeartbeatGroupedRow | null;
  mode: "grouped" | "details";
};

function dash(v: any) {
  const s = String(v ?? "").trim();
  return s || "—";
}

function boolText(v: any) {
  if (v === true) return "Yes";
  if (v === false) return "No";
  return "—";
}

function getVal(row: any, normalKey: string, groupedKey?: string) {
  return row?.[normalKey] ?? (groupedKey ? row?.[groupedKey] : undefined);
}

function Field({ label, value }: { label: string; value: any }) {
  return (
    <div className="border-b px-3 py-2">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="text-xs font-medium break-words">{dash(value)}</div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border mb-3 bg-[hsl(var(--card))]">
      <div className="border-b px-3 py-2 text-xs font-semibold">{title}</div>
      {children}
    </div>
  );
}

function LabelValueList({
  rows,
  emptyText,
}: {
  rows?: HeartbeatLabelValue[] | null;
  emptyText: string;
}) {
  const list = Array.isArray(rows) ? rows : [];

  if (!list.length) {
    return <div className="p-3 text-xs text-muted-foreground">{emptyText}</div>;
  }

  return (
    <div className="divide-y">
      {list.map((x, i) => (
        <div key={`${x.label || i}-${i}`} className="px-3 py-2">
          <div className="text-[11px] text-muted-foreground">
            {dash(x.label)}
          </div>
          <div className="text-xs break-words">{dash(x.value)}</div>
        </div>
      ))}
    </div>
  );
}

function PendingRows({ rows }: { rows?: HeartbeatPendingRow[] | null }) {
  const list = Array.isArray(rows) ? rows : [];

  if (!list.length) {
    return (
      <div className="p-3 text-xs text-muted-foreground">
        No pending row details.
      </div>
    );
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2">Table Key</th>
            <th className="text-left p-2">Table Name</th>
            <th className="text-right p-2">Pending</th>
          </tr>
        </thead>
        <tbody>
          {list.map((x, i) => (
            <tr key={`${x.table_key || i}-${i}`} className="border-b">
              <td className="p-2">{dash(x.table_key)}</td>
              <td className="p-2">{dash(x.table_name)}</td>
              <td className="p-2 text-right">{dash(x.pending_count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JsonBlock({ value }: { value: any }) {
  return (
    <pre className="text-[11px] whitespace-pre-wrap break-words p-3 bg-muted/30 overflow-auto max-h-[320px]">
      {JSON.stringify(value ?? {}, null, 2)}
    </pre>
  );
}

export default function HeartbeatDetailsDrawer({
  open,
  onOpenChange,
  row,
  mode,
}: Props) {
  const title = row
    ? `${dash(row.vessel_name)} / ${dash(row.imo_no)}`
    : "Heartbeat Details";

  const isGrouped = mode === "grouped";

  const source = getVal(row, "source", "last_source");
  const message = getVal(row, "message", "last_message");
  const pid = getVal(row, "pid", "last_pid");

  const agentStatus = getVal(row, "agent_status", "last_agent_status");
  const dbStatus = getVal(row, "db_status", "last_db_status");
  const backendStatus = getVal(row, "backend_status", "last_backend_status");
  const currentJob = getVal(row, "current_job", "last_current_job");
  const isBusy = getVal(row, "is_busy", "last_is_busy");
  const busySince = getVal(row, "busy_since", "last_busy_since");

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Heartbeat Diagnostics"
      subtitle={title}
      width={900}
      bodyScroll
    >
      {!row ? (
        <div className="p-4 text-xs text-muted-foreground">No row selected.</div>
      ) : (
        <div className="p-3">
          <Section title="Vessel">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <Field label="Organisation" value={row.org_name} />
              <Field label="Vessel Code" value={row.vessel_code} />
              <Field label="Vessel Name" value={row.vessel_name} />
              <Field label="IMO No" value={row.imo_no} />
              {isGrouped ? (
                <>
                  <Field label="Total Entries" value={(row as any).total_entries} />
                  <Field
                    label="Last Heartbeat"
                    value={(row as any).max_heartbeat_at}
                  />
                  <Field
                    label="Last Created"
                    value={(row as any).max_created_at}
                  />
                </>
              ) : (
                <>
                  <Field label="Heartbeat At" value={(row as any).heartbeat_at} />
                  <Field label="Created At" value={(row as any).created_at} />
                </>
              )}
            </div>
          </Section>

          <Section title="Agent Status">
            <div className="grid grid-cols-1 md:grid-cols-3">
              <Field label="Source" value={source} />
              <Field label="Message" value={message} />
              <Field label="PID" value={pid} />
              <Field label="Agent Status" value={agentStatus} />
              <Field label="DB Status" value={dbStatus} />
              <Field label="Backend Status" value={backendStatus} />
              <Field label="Current Job" value={currentJob} />
              <Field label="Is Busy" value={boolText(isBusy)} />
              <Field label="Busy Since" value={busySince} />
            </div>
          </Section>

          <Section title="Last Error">
            {row.last_error ? (
              <LabelValueList rows={[row.last_error]} emptyText="No error." />
            ) : (
              <div className="p-3 text-xs text-muted-foreground">No error.</div>
            )}
          </Section>

          <Section title="Last Success">
            {row.last_success ? (
              <LabelValueList rows={[row.last_success]} emptyText="No success." />
            ) : (
              <div className="p-3 text-xs text-muted-foreground">No success.</div>
            )}
          </Section>

          <Section title={`Pending Rows (${dash(row.pending_rows_status)})`}>
            <PendingRows rows={row.pending_rows} />
          </Section>

          <Section title="Diagnostics">
            <LabelValueList
              rows={row.diagnostics}
              emptyText="No diagnostics found."
            />
          </Section>

          <Section title="Raw Payload">
            <JsonBlock value={row.raw_payload} />
          </Section>
        </div>
      )}
    </SmartDrawer>
  );
}