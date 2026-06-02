// src/compos/scope/BuVessel.tsx
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

import VesselsBUSelector from "@/compos/scope/VesselsBUSelector";
import VesselSelector from "@/compos/scope/VesselSelector";

type Status = "active" | "inactive" | "all";
type Mode = "multi" | "single";

type Opt = { value: string; label: string; code?: string };

function normArr(v: string | string[] | undefined) {
  const a = Array.isArray(v) ? v : v ? [String(v)] : [];
  return a.map((x) => x.trim()).filter(Boolean);
}

function defaultVal(mode: Mode) {
  return mode === "multi" ? ([] as string[]) : "";
}

export default function BuVessel({
  className,
  disabled,

  buMode = "multi",
  vesselMode = "multi",

  buStatus = "active",
  vesselStatus = "active",

  autoPickFirstBu = true,
  autoPickFirstVessel = true,

  selectAllBuOnLoad = false,
  selectAllVesselsOnLoad = false,

  businessUnitValue,
  vesselValue,
  onBusinessUnitChange,
  onVesselChange,
  onVesselLabelChange,

  persist = "none",
  buStorageKey = "app.scope.vessel_business_units",
  vesselStorageKey = "app.scope.vessels",
}: {
  className?: string;
  disabled?: boolean;

  buMode?: Mode;
  vesselMode?: Mode;

  buStatus?: Status;
  vesselStatus?: Status;

  autoPickFirstBu?: boolean;
  autoPickFirstVessel?: boolean;

  selectAllBuOnLoad?: boolean;
  selectAllVesselsOnLoad?: boolean;

  businessUnitValue?: string | string[];
  vesselValue?: string | string[];
  onBusinessUnitChange?: (v: string | string[]) => void;
  onVesselChange?: (v: string | string[]) => void;

  onVesselLabelChange?: (s: {
    labels: string[];
    label: string;
    selected: Opt[];
  }) => void;

  persist?: "none" | "local";
  buStorageKey?: string;
  vesselStorageKey?: string;
}) {
  const buControlled = businessUnitValue !== undefined;
  const vesselControlled = vesselValue !== undefined;

  const [buLocal, setBuLocal] = React.useState<string | string[]>(() =>
    defaultVal(buMode),
  );
  const [vslLocal, setVslLocal] = React.useState<string | string[]>(() =>
    defaultVal(vesselMode),
  );

  React.useEffect(() => {
    if (persist !== "local") return;
    if (typeof window === "undefined") return;

    if (!buControlled) {
      try {
        const raw = window.localStorage.getItem(buStorageKey);
        if (raw) setBuLocal(JSON.parse(raw));
      } catch {}
    }

    if (!vesselControlled) {
      try {
        const raw = window.localStorage.getItem(vesselStorageKey);
        if (raw) setVslLocal(JSON.parse(raw));
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buVal = (buControlled ? businessUnitValue : buLocal) as any;
  const vslVal = (vesselControlled ? vesselValue : vslLocal) as any;

  const hasBU = normArr(buVal).length > 0;

  const setBU = React.useCallback(
    (next: string | string[]) => {
      if (!buControlled) {
        setBuLocal(next as any);

        if (persist === "local") {
          try {
            window.localStorage.setItem(buStorageKey, JSON.stringify(next));
          } catch {}
        }
      }

      onBusinessUnitChange?.(next);

      if (normArr(next).length === 0) {
        const cleared = defaultVal(vesselMode);

        if (!vesselControlled) {
          setVslLocal(cleared as any);

          if (persist === "local") {
            try {
              window.localStorage.setItem(
                vesselStorageKey,
                JSON.stringify(cleared),
              );
            } catch {}
          }
        }

        onVesselChange?.(cleared as any);
      }
    },
    [
      buControlled,
      buStorageKey,
      onBusinessUnitChange,
      onVesselChange,
      persist,
      vesselControlled,
      vesselMode,
      vesselStorageKey,
    ],
  );

  const setVessel = React.useCallback(
    (next: string | string[]) => {
      if (!vesselControlled) {
        setVslLocal(next as any);

        if (persist === "local") {
          try {
            window.localStorage.setItem(vesselStorageKey, JSON.stringify(next));
          } catch {}
        }
      }

      onVesselChange?.(next);
    },
    [onVesselChange, persist, vesselControlled, vesselStorageKey],
  );

  return (
    <div className={cn("flex items-center", className)}>
      <VesselSelector
        variant="icon"
        mode={vesselMode}
        status={vesselStatus}
        businessUnitValue={buVal}
        value={vslVal}
        onChange={setVessel}
        onLabelChange={onVesselLabelChange}
        disabled={!!disabled || !hasBU}
        className={cn("rounded-none")}
        autoPickFirst={autoPickFirstVessel}
        selectAllOnLoad={selectAllVesselsOnLoad}
        persist={persist}
        storageKey={vesselStorageKey}
      />

      <VesselsBUSelector
        variant="icon"
        mode={buMode}
        status={buStatus}
        value={buVal}
        onChange={setBU}
        disabled={!!disabled}
        className={cn("-ml-px rounded-none")}
        autoPickFirst={autoPickFirstBu}
        selectAllOnLoad={selectAllBuOnLoad}
        persist={persist}
        storageKey={buStorageKey}
      />
    </div>
  );
}