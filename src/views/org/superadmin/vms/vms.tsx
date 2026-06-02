// src/views/org/superadmin/vms/vms.tsx

"use client";

import React, { useMemo, useState } from "react";
import {
  KeyRound,
  Download,
  ScrollText,
  HeartPulse,
  Database,
} from "lucide-react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";
import SimpleTabs from "@/compos/other/SimpleTabs";
import VmsKeysTab from "./tabs/keys/VmsKeysTab";
import VmsVersionsTab from "./tabs/versioning/VmsVersionsTab";
import SyncLogsTab from "./tabs/synclogs/SyncLogsTab";
import HeartbeatTab from "./tabs/heartbeat/HeartbeatTab";
import TableDataTab from "./tabs/tabledata/TableDataTab";
import ReplicateTab from "./tabs/replicate/ReplicateTab";

export default function VmsSettingsPage() {
  const { theme } = useAppTheme();
  const [activeIndex, setActiveIndex] = useState(0);

  const tabs = useMemo(
    () => [
      {
        key: "vms-keys",
        title: "VMS Keys",
        titleNode: (
          <span className="inline-flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            <span>VMS Keys</span>
          </span>
        ),
        showDot: false,
        content: <VmsKeysTab />,
      },
      {
        key: "vms-versioning",
        title: "Offline Versions",
        titleNode: (
          <span className="inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>Offline Versions</span>
          </span>
        ),
        showDot: false,
        content: <VmsVersionsTab />,
      },
      {
        key: "sync-logs",
        title: "Sync Logs",
        titleNode: (
          <span className="inline-flex items-center gap-2">
            <ScrollText className="h-4 w-4" />
            <span>Sync Logs</span>
          </span>
        ),
        showDot: false,
        content: <SyncLogsTab />,
      },
      {
        key: "table-data",
        title: "Table Data",
        titleNode: (
          <span className="inline-flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span>Table Data</span>
          </span>
        ),
        showDot: false,
        content: <TableDataTab />,
      },
      {
        key: "heartbeat",
        title: "Heartbeat",
        titleNode: (
          <span className="inline-flex items-center gap-2">
            <HeartPulse className="h-4 w-4" />
            <span>Heartbeat</span>
          </span>
        ),
        showDot: false,
        content: <HeartbeatTab />,
      },
      {
        key: "replicate",
        title: "Replicate",
        titleNode: (
          <span className="inline-flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span>Replicate</span>
          </span>
        ),
        showDot: false,
        content: <ReplicateTab />,
      },
    ],
    [],
  );

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1")}>
          <h1 className="text-base md:text-sm font-semibold">VMS Settings</h1>
          <p className="text-[11px] md:text-xs text-muted-foreground">
            Manage vessel offline keys, desktop offline installer versions, sync
            error logs, offline table data, and heartbeat status.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        <SimpleTabs
          variant="vertical"
          tabs={tabs}
          activeIndex={activeIndex}
          onTabChange={(index) => setActiveIndex(index)}
          contentClass="p-0"
        />
      </div>
    </div>
  );
}
