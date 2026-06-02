// erp-frontend/src/views/org/org-structure/branches/forms/LocationsGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import SearchInput from "@/compos/other/SearchInput";
import SmartSelect, { type SmartSelectValue } from "@/compos/other/SmartSelect";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { MapPin, SquarePlus, SquareArrowOutUpRight, Trash2 } from "lucide-react";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { BusinessUnitView } from "../../companystructure/org.types";

export const formMeta = {
  title: "Locations",
  subtitle: "Locations are created under Branches (which live under Business Units).",
};

const API_PREFIX = "/org";

/* ---------------- small http helpers ---------------- */

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function del<T>(url: string, config?: any) {
  try {
    const res = await http.delete(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- backend-aligned local types (snake_case) ---------------- */

type BranchView = {
  br_uuid: string;
  bu_uuid: string;

  branch_code: string;
  branch_name: string;
  branch_short_name?: string | null;
  branch_type?: string | null;

  status?: string | null;
  city?: string | null;
  state?: string | null;
  address_country?: string | null;
  region?: string | null;
  currency?: string | null;
  manager?: string | null;
  email?: string | null;
};

type BranchUI = {
  branchId: string;
  buId: string;

  branchCode: string;
  branchName: string;
  branchShortName?: string;
  branchType?: string;

  status?: string;
  city?: string;
  state?: string;
  addressCountry?: string;
  region?: string;
  currency?: string;
  manager?: string;
  email?: string;
};

type LocationView = {
  loc_uuid: string;
  br_uuid: string;

  location_code: string;
  location_name: string;
  location_type?: string | null;

  email?: string | null;
  phone?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

  lat?: number | null;
  lng?: number | null;

  status?: string | null;
  notes?: string | null;
};

type LocationUI = {
  locationId: string;
  branchId: string;

  locationCode: string;
  locationName: string;
  locationType?: string;

  email?: string;
  phone?: string;

  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;

  lat?: number;
  lng?: number;

  status?: string;
  notes?: string;
};

function mapBranch(b: BranchView): BranchUI {
  return {
    branchId: String(b?.br_uuid ?? ""),
    buId: String(b?.bu_uuid ?? ""),

    branchCode: b?.branch_code ?? "",
    branchName: b?.branch_name ?? "",
    branchShortName: (b?.branch_short_name ?? "") || "",
    branchType: (b?.branch_type ?? "branch") || "branch",

    status: (b?.status ?? "active") || "active",
    city: (b?.city ?? "") || "",
    state: (b?.state ?? "") || "",
    addressCountry: (b?.address_country ?? "") || "",
    region: (b?.region ?? "") || "",
    currency: (b?.currency ?? "") || "",
    manager: (b?.manager ?? "") || "",
    email: (b?.email ?? "") || "",
  };
}

function mapLocation(l: LocationView): LocationUI {
  return {
    locationId: String(l?.loc_uuid ?? ""),
    branchId: String(l?.br_uuid ?? ""),

    locationCode: l?.location_code ?? "",
    locationName: l?.location_name ?? "",
    locationType: (l?.location_type ?? "office") || "office",

    email: (l?.email ?? "") || "",
    phone: (l?.phone ?? "") || "",

    address1: (l?.address1 ?? "") || "",
    address2: (l?.address2 ?? "") || "",
    city: (l?.city ?? "") || "",
    state: (l?.state ?? "") || "",
    country: (l?.country ?? "") || "",
    pincode: (l?.pincode ?? "") || "",

    lat: l?.lat ?? undefined,
    lng: l?.lng ?? undefined,

    status: (l?.status ?? "active") || "active",
    notes: (l?.notes ?? "") || "",
  };
}

/* ---------------- local APIs ---------------- */

async function listBusinessUnits(): Promise<BusinessUnitView[]> {
  return get<BusinessUnitView[]>(`${API_PREFIX}/business-units`);
}

async function listBranchesByBU(buUUID: string): Promise<BranchUI[]> {
  const rows = await get<BranchView[]>(`${API_PREFIX}/branches`, { params: { bu_uuid: buUUID } });
  return (rows || []).map(mapBranch);
}

async function listAllBranches(): Promise<BranchUI[]> {
  const units = await listBusinessUnits();
  if (!units?.length) return [];
  const all = await Promise.all(units.map((u) => listBranchesByBU(String(u.bu_uuid))));
  return all.flat();
}

async function listLocations(filter?: { branchId?: string | null }): Promise<LocationUI[]> {
  const params = filter?.branchId ? { br_uuid: filter.branchId } : undefined;
  const rows = await get<LocationView[]>(`${API_PREFIX}/locations`, { params });
  return (rows || []).map(mapLocation);
}

async function deleteLocation(locUUID: string): Promise<void> {
  await del<void>(`${API_PREFIX}/locations/${encodeURIComponent(locUUID)}`);
}

/* ---------------- UI ---------------- */

type Props = {
  selectedBranch: RowData | null;
  onNewLocation: () => void;
  onRowAction: (action: "edit" | "delete", row: RowData) => void;
};

function badge(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "border-green-600 text-green-600 bg-green-500/5";
  if (s === "on-hold") return "border-amber-600 text-amber-700 bg-amber-500/5";
  if (s === "inactive") return "border-red-600 text-red-600 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground";
}

export default function LocationsGrid({ selectedBranch, onNewLocation, onRowAction }: Props) {
  const [branches, setBranches] = useState<BranchUI[]>([]);
  const [rows, setRows] = useState<LocationUI[]>([]);
  const [q, setQ] = useState("");

  const [branchId, setBranchId] = useState<string>((selectedBranch as any)?.branchId || ""); // UUID

  const load = async (bUUID?: string) => {
    try {
      const [b, l] = await Promise.all([
        listAllBranches(),
        listLocations({ branchId: bUUID ? bUUID : null }),
      ]);
      setBranches(b);
      setRows(l);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load locations.");
    }
  };

  useEffect(() => {
    const init = (selectedBranch as any)?.branchId || "";
    setBranchId(init);
    load(init || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBranch]);

  const branchOptions = useMemo(
    () => [
      { label: "All Branches", value: "" },
      ...branches.map((b) => ({ label: `${b.branchName} (${b.branchCode})`, value: b.branchId })),
    ],
    [branches]
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      return (
        String(r.locationCode || "").toLowerCase().includes(s) ||
        String(r.locationName || "").toLowerCase().includes(s) ||
        String(r.locationType || "").toLowerCase().includes(s) ||
        String(r.city || "").toLowerCase().includes(s)
      );
    });
  }, [rows, q]);

  const delRow = (row: LocationUI) => {
    showConfirmToast({
      title: "Delete Location?",
      message: `Delete ${row.locationName} (${row.locationCode})?`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        try {
          await deleteLocation(String(row.locationId)); // UUID
          toast.success("Location deleted.");
          load(branchId);
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
        }
      },
    });
  };

  const onBranchChange = (v: SmartSelectValue) => {
    const next = String(v || "");
    setBranchId(next);
    load(next);
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <div className="text-[11px] text-muted-foreground">
            Showing <span className="font-medium">{filtered.length}</span> locations
          </div>

          <div className="w-full md:w-[320px] border px-2 py-1 bg-[hsl(var(--card))] rounded-none">
            <SmartSelect type="single" value={branchId} options={branchOptions} onChange={onBranchChange} />
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <div className="w-full md:w-[320px]">
            <SearchInput value={q} onChange={setQ} placeholder="Search location / code / city..." />
          </div>

          <button
            type="button"
            className={cn(
              "btn-pressable border px-3 py-2 text-xs flex items-center gap-2 rounded-none",
              "hover:bg-[hsl(var(--primary))] hover:text-white hover:border-[hsl(var(--primary))]"
            )}
            onClick={onNewLocation}
            title="Add Location"
          >
            <SquarePlus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r) => (
            <div key={String(r.locationId)} className="border bg-[hsl(var(--card))] rounded-none">
              <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{r.locationName}</div>
                  <div className="text-[10px] text-muted-foreground truncate">
                    {r.locationCode} • {r.locationType || "location"}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-1">
                    <IconButton title="Edit Location" onClick={() => onRowAction("edit", r as any)}>
                      <SquareArrowOutUpRight className="w-3 h-3" />
                    </IconButton>
                    <IconButton title="Delete Location" danger onClick={() => delRow(r)}>
                      <Trash2 className="w-3 h-3" />
                    </IconButton>
                  </div>

                  <span className={cn("mt-1 px-1.5 py-[2px] text-[10px] border", badge(r.status))}>
                    {String(r.status || "unknown").toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="px-3 py-2 text-[11px] text-muted-foreground space-y-1">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span className="truncate">
                    {r.city || "-"}
                    {r.state ? `, ${r.state}` : ""}
                    {r.country ? ` • ${r.country}` : ""}
                  </span>
                </div>
                <div className="truncate">{r.email || "-"}</div>
                <div className="truncate">{r.phone || "-"}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

(LocationsGrid as any).formMeta = formMeta;
