// erp-frontend/src/views/org/org-structure/branches/forms/BranchesGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import SearchInput from "@/compos/other/SearchInput";
import SmartSelect, { type SmartSelectValue } from "@/compos/other/SmartSelect";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { MapPin, SquareArrowOutUpRight, Trash2, Building2 } from "lucide-react";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { BusinessUnitView } from "../../companystructure/org.types";

export const formMeta = {
  title: "All Branches",
  subtitle: "Branches live under Business Units. Use quick actions to edit or manage locations.",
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

/* ---------------- backend-aligned (snake_case) local types ---------------- */

type BranchView = {
  br_uuid: string;
  bu_uuid: string;

  branch_code: string;
  branch_name: string;
  branch_short_name?: string | null;
  branch_type?: string | null;

  region?: string | null;
  country?: string | null;
  timezone?: string | null;
  currency?: string | null;

  email?: string | null;
  phone?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  address_country?: string | null;
  pincode?: string | null;

  manager?: string | null;
  manager_email?: string | null;
  manager_phone?: string | null;

  lat?: number | null;
  lng?: number | null;

  status?: "active" | "on-hold" | "inactive" | string;
  notes?: string | null;
};

type BranchUI = {
  branchId: string; // br_uuid
  buId: string; // bu_uuid

  branchCode: string;
  branchName: string;
  branchShortName?: string;
  branchType?: string;

  region?: string;
  country?: string;
  timezone?: string;
  currency?: string;

  email?: string;
  phone?: string;

  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  addressCountry?: string;
  pincode?: string;

  manager?: string;
  managerEmail?: string;
  managerPhone?: string;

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

    region: (b?.region ?? "") || "",
    country: (b?.country ?? "") || "",
    timezone: (b?.timezone ?? "") || "",
    currency: (b?.currency ?? "") || "",

    email: (b?.email ?? "") || "",
    phone: (b?.phone ?? "") || "",

    address1: (b?.address1 ?? "") || "",
    address2: (b?.address2 ?? "") || "",
    city: (b?.city ?? "") || "",
    state: (b?.state ?? "") || "",
    addressCountry: (b?.address_country ?? "") || "",
    pincode: (b?.pincode ?? "") || "",

    manager: (b?.manager ?? "") || "",
    managerEmail: (b?.manager_email ?? "") || "",
    managerPhone: (b?.manager_phone ?? "") || "",

    lat: b?.lat ?? undefined,
    lng: b?.lng ?? undefined,

    status: (b?.status ?? "active") as any,
    notes: (b?.notes ?? "") || "",
  };
}

/* ---------------- local APIs ---------------- */

async function listBusinessUnits(): Promise<BusinessUnitView[]> {
  return get<BusinessUnitView[]>(`${API_PREFIX}/business-units`);
}

async function listBranchesByBU(bu_uuid: string): Promise<BranchUI[]> {
  const rows = await get<BranchView[]>(`${API_PREFIX}/branches`, { params: { bu_uuid } });
  return (rows || []).map(mapBranch);
}

async function deleteBranch(br_uuid: string): Promise<void> {
  await del<void>(`${API_PREFIX}/branches/${encodeURIComponent(br_uuid)}`);
}

/* ---------------- ui helpers ---------------- */

type Props = {
  onRowAction: (action: "edit" | "locations" | "delete", row: RowData) => void;
  selectedRow: RowData | null;
};

function badge(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "border-green-600 text-green-600 bg-green-500/5";
  if (s === "on-hold") return "border-amber-600 text-amber-700 bg-amber-500/5";
  if (s === "inactive") return "border-red-600 text-red-600 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground";
}

function initials(name?: string) {
  if (!name) return "?";
  const p = name.trim().split(" ");
  if (p.length === 1) return p[0].charAt(0).toUpperCase();
  return (p[0].charAt(0) || "").toUpperCase() + (p[1].charAt(0) || "").toUpperCase();
}

function BranchCard({
  row,
  active,
  buName,
  onEdit,
  onLocations,
  onDelete,
}: {
  row: BranchUI;
  active: boolean;
  buName: string;
  onEdit: () => void;
  onLocations: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active ? "border-[hsl(var(--primary))]" : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]"
      )}
      onClick={onEdit}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 border flex items-center justify-center text-[11px] font-semibold bg-[hsl(var(--muted))]">
            {initials(row.branchShortName || row.branchName)}
          </div>

          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold truncate">{row.branchName}</span>
            <span className="text-[10px] text-muted-foreground truncate">
              {row.branchCode} • {row.branchType || "branch"} • {buName}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-1">
            <IconButton title="Edit Branch" onClick={onEdit}>
              <SquareArrowOutUpRight className="w-3 h-3" />
            </IconButton>
            <IconButton title="Manage Locations" onClick={onLocations}>
              <MapPin className="w-3 h-3" />
            </IconButton>
            <IconButton title="Delete Branch" danger onClick={onDelete}>
              <Trash2 className="w-3 h-3" />
            </IconButton>
          </div>

          <span className={cn("mt-1 px-1.5 py-[2px] text-[10px] border", badge(row.status))}>
            {String(row.status || "unknown").toUpperCase()}
          </span>
        </div>
      </div>

      <div className="px-3 py-2 text-[11px] text-muted-foreground flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            <span className="truncate">
              {row.city || "-"}
              {row.state ? `, ${row.state}` : ""}
              {row.addressCountry ? ` • ${row.addressCountry}` : ""}
            </span>
          </div>
          <div className="truncate">
            Manager: <span className="text-foreground">{row.manager || "Not set"}</span>
          </div>
          <div className="truncate">
            Contact: <span className="text-foreground">{row.email || "-"}</span>
          </div>
        </div>

        <div className="mt-2 pt-2 border-t flex items-center justify-between text-[10px]">
          <span className="truncate">{row.region || "-"}</span>
          <span className="whitespace-nowrap">{row.currency ? `Curr: ${row.currency}` : ""}</span>
        </div>
      </div>
    </div>
  );
}

export default function BranchesGrid({ onRowAction, selectedRow }: Props) {
  const [rows, setRows] = useState<BranchUI[]>([]);
  const [units, setUnits] = useState<BusinessUnitView[]>([]);
  const [buId, setBuId] = useState<string>(""); // bu_uuid
  const [q, setQ] = useState("");

  const loadUnits = async () => {
    const u = await listBusinessUnits();
    setUnits(u);

    const nextBu = buId || u[0]?.bu_uuid || "";
    setBuId(nextBu);

    return { units: u, nextBu };
  };

  const loadBranches = async (nextBuUUID: string) => {
    if (!nextBuUUID) {
      setRows([]);
      return;
    }
    const b = await listBranchesByBU(nextBuUUID);
    setRows(b);
  };

  const load = async () => {
    try {
      const { nextBu } = await loadUnits();
      await loadBranches(nextBu);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load branches.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const u of units) m.set(String(u.bu_uuid), `${u.unit_name} (${u.unit_code})`);
    return m;
  }, [units]);

  const buOptions = useMemo(
    () => units.map((u) => ({ label: `${u.unit_name} (${u.unit_code})`, value: u.bu_uuid })),
    [units]
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      const bu = buMap.get(String(r.buId)) || "";
      return (
        String(r.branchCode || "").toLowerCase().includes(s) ||
        String(r.branchName || "").toLowerCase().includes(s) ||
        String(r.branchShortName || "").toLowerCase().includes(s) ||
        bu.toLowerCase().includes(s)
      );
    });
  }, [rows, q, buMap]);

  const onBUChange = async (v: SmartSelectValue) => {
    const next = String(v || "");
    setBuId(next);
    try {
      await loadBranches(next);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load branches.");
    }
  };

  const delBranch = (row: BranchUI) => {
    showConfirmToast({
      title: "Delete Branch?",
      message: `Delete ${row.branchName} (${row.branchCode})?`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        try {
          await deleteBranch(String(row.branchId));
          toast.success("Branch deleted.");
          await loadBranches(buId);
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
        }
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="text-[11px] text-muted-foreground">
            Showing <span className="font-medium">{filtered.length}</span> branches
          </div>

          <div className="w-full md:w-[320px] border px-2 py-1 bg-[hsl(var(--card))] rounded-none">
            <SmartSelect type="single" value={buId} options={buOptions} onChange={onBUChange} />
          </div>
        </div>

        <div className="w-full md:w-[360px]">
          <SearchInput value={q} onChange={setQ} placeholder="Search branch / code..." />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r) => {
            const active = selectedRow && String((selectedRow as any).branchId) === String(r.branchId);
            const buName = buMap.get(String(r.buId)) || "—";
            return (
              <BranchCard
                key={String(r.branchId)}
                row={r}
                active={!!active}
                buName={buName}
                onEdit={() => onRowAction("edit", r as any)}
                onLocations={() => onRowAction("locations", r as any)}
                onDelete={() => delBranch(r)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

(BranchesGrid as any).formMeta = formMeta;
