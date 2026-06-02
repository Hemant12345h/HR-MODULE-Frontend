// src/views/org/superadmin/vms/tabs/replicate/ReplicateTab.tsx

"use client";

import React, { useMemo, useState } from "react";
import { Database, Package, ShipWheel, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import MastersReplicate from "./masters";
import EquipmentsReplicate from "./equipments";
import SparesReplicate from "./spares";
import MaintenanceJobsReplicate from "./maintenancejobs";

type ReplicateKey = "masters" | "equipment" | "spares" | "jobs";

export default function ReplicateTab() {
  const [active, setActive] = useState<ReplicateKey>("masters");

  const items = useMemo(
    () => [
      {
        key: "masters" as const,
        label: "Dropdown Master's",
        icon: Database,
        content: <MastersReplicate />,
      },
      {
        key: "equipment" as const,
        label: "Equipment",
        icon: ShipWheel,
        content: <EquipmentsReplicate />,
      },
      {
        key: "spares" as const,
        label: "Spares / Materials",
        icon: Package,
        content: <SparesReplicate />,
      },
      {
        key: "jobs" as const,
        label: "Maintenance Jobs",
        icon: Wrench,
        content: <MaintenanceJobsReplicate />,
      },
    ],
    [],
  );

  const selected = items.find((x) => x.key === active);

  return (
    <div className="w-full h-full flex overflow-hidden">
      <aside className="w-[230px] shrink-0 border-r bg-[hsl(var(--background))] p-2">
        <div className="text-xs font-semibold px-2 py-2">Replicate Data</div>

        <div className="flex flex-col gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActive(item.key)}
                className={cn(
                  "w-full h-9 px-2 text-xs border flex items-center gap-2 text-left",
                  "hover:bg-[hsl(var(--accent))]/20",
                  isActive
                    ? "bg-[hsl(var(--accent))]/25 border-[hsl(var(--primary))]"
                    : "bg-transparent",
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-auto">
        {selected?.content}
      </main>
    </div>
  );
}