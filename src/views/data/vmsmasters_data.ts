// erp-frontend/src/views/data/vmsmasters_data.ts
"use client";

export type VmsMasterStatus = "active" | "inactive";

export type VmsMasterGroup = {
  id: string;
  label: string;
  icon?: string;
  seq: number;
};

export type VmsMasterDef = {
  key: string; // unique master key
  groupId: string;
  label: string;
  description?: string;
  valueMode?: "code" | "value";
  seq: number;
};

export type VmsMasterItemDB = {
  itid: string;
  mkey: string;

  itcd: string; // code
  itlb: string; // label
  itvl?: string; // value (optional)

  srt?: number;
  sts?: VmsMasterStatus;

  tags?: string[];
  meta?: Record<string, any>;

  is_sys?: boolean; // system locked
  crat?: string;
  upat?: string;
};

export type VmsMasterItemUI = {
  itemId: string;
  masterKey: string;

  code: string;
  label: string;
  value?: string;

  sortOrder?: number;
  status?: VmsMasterStatus;

  tags?: string[];
  meta?: Record<string, any>;

  isSystem?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export function uid() {
  // @ts-ignore
  return (
    (globalThis.crypto?.randomUUID?.() as string) ||
    `id_${Date.now()}_${Math.random().toString(16).slice(2)}`
  );
}

export function nowIso() {
  return new Date().toISOString();
}

export function dbToUi(x: VmsMasterItemDB): VmsMasterItemUI {
  return {
    itemId: x.itid,
    masterKey: x.mkey,
    code: x.itcd,
    label: x.itlb,
    value: x.itvl,
    sortOrder: x.srt,
    status: x.sts || "active",
    tags: x.tags || [],
    meta: x.meta || {},
    isSystem: !!x.is_sys,
    createdAt: x.crat,
    updatedAt: x.upat,
  };
}

export function uiToDb(
  x: Partial<VmsMasterItemUI> & { masterKey: string; itemId: string }
): VmsMasterItemDB {
  return {
    itid: x.itemId,
    mkey: x.masterKey,
    itcd: x.code || "",
    itlb: x.label || "",
    itvl: x.value || "",
    srt: x.sortOrder ?? 0,
    sts: x.status || "active",
    tags: x.tags || [],
    meta: x.meta || {},
    is_sys: !!x.isSystem,
    upat: nowIso(),
  };
}

/* -------------------- LEFT MENU (Groups + Masters) -------------------- */

export const VMS_MASTER_GROUPS: VmsMasterGroup[] = [
  { id: "vessel", label: "Vessel", seq: 1 },
  { id: "crew", label: "Crew", seq: 2 },
  { id: "ops", label: "Operations", seq: 3 },
  { id: "safety", label: "Safety & Compliance", seq: 4 },
];

export const VMS_MASTER_DEFS: VmsMasterDef[] = [
  // Vessel
  { key: "vessel_types", groupId: "vessel", label: "Vessel Types", valueMode: "code", seq: 1 },
  { key: "vessel_flags", groupId: "vessel", label: "Flags / Registry", valueMode: "code", seq: 2 },
  { key: "class_societies", groupId: "vessel", label: "Class Societies", valueMode: "code", seq: 3 },

  // Crew
  { key: "ranks", groupId: "crew", label: "Ranks", valueMode: "code", seq: 1 },
  { key: "nationalities", groupId: "crew", label: "Nationalities", valueMode: "code", seq: 2 },
  { key: "contract_types", groupId: "crew", label: "Contract Types", valueMode: "code", seq: 3 },

  // Operations
  { key: "ports", groupId: "ops", label: "Ports", valueMode: "code", seq: 1 },
  { key: "voyage_types", groupId: "ops", label: "Voyage Types", valueMode: "code", seq: 2 },
  { key: "cargo_types", groupId: "ops", label: "Cargo Types", valueMode: "code", seq: 3 },

  // Safety & Compliance
  { key: "certificate_types", groupId: "safety", label: "Certificate Types", valueMode: "code", seq: 1 },
  { key: "incident_types", groupId: "safety", label: "Incident Types", valueMode: "code", seq: 2 },
  { key: "ppe_types", groupId: "safety", label: "PPE Types", valueMode: "code", seq: 3 },
];

/* -------------------- DUMMY DATA SEED -------------------- */

export const VMS_MASTER_ITEMS_SEED: VmsMasterItemDB[] = [
  // Vessel Types
  { itid: uid(), mkey: "vessel_types", itcd: "osv", itlb: "Offshore Support Vessel", itvl: "osv", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "vessel_types", itcd: "psv", itlb: "Platform Supply Vessel", itvl: "psv", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Flags
  { itid: uid(), mkey: "vessel_flags", itcd: "IN", itlb: "India", itvl: "IN", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "vessel_flags", itcd: "AE", itlb: "UAE", itvl: "AE", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Class Societies
  { itid: uid(), mkey: "class_societies", itcd: "dnv", itlb: "DNV", itvl: "DNV", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "class_societies", itcd: "abs", itlb: "ABS", itvl: "ABS", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Ranks
  { itid: uid(), mkey: "ranks", itcd: "master", itlb: "Master", itvl: "master", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "ranks", itcd: "ce", itlb: "Chief Engineer", itvl: "ce", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Nationalities
  { itid: uid(), mkey: "nationalities", itcd: "IN", itlb: "Indian", itvl: "IN", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "nationalities", itcd: "PH", itlb: "Filipino", itvl: "PH", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Contract Types
  { itid: uid(), mkey: "contract_types", itcd: "fixed", itlb: "Fixed Term", itvl: "fixed", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "contract_types", itcd: "relief", itlb: "Relief", itvl: "relief", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Ports
  { itid: uid(), mkey: "ports", itcd: "mum", itlb: "Mumbai", itvl: "Mumbai", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "ports", itcd: "jebel", itlb: "Jebel Ali", itvl: "Jebel Ali", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Voyage Types
  { itid: uid(), mkey: "voyage_types", itcd: "spot", itlb: "Spot", itvl: "spot", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "voyage_types", itcd: "term", itlb: "Term", itvl: "term", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Cargo Types
  { itid: uid(), mkey: "cargo_types", itcd: "bulk", itlb: "Bulk", itvl: "bulk", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "cargo_types", itcd: "gen", itlb: "General Cargo", itvl: "gen", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Certificate Types
  { itid: uid(), mkey: "certificate_types", itcd: "safety", itlb: "Safety Certificate", itvl: "safety", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "certificate_types", itcd: "class", itlb: "Class Certificate", itvl: "class", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // Incident Types
  { itid: uid(), mkey: "incident_types", itcd: "injury", itlb: "Injury", itvl: "injury", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "incident_types", itcd: "spill", itlb: "Spill", itvl: "spill", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },

  // PPE Types
  { itid: uid(), mkey: "ppe_types", itcd: "helmet", itlb: "Helmet", itvl: "helmet", srt: 1, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
  { itid: uid(), mkey: "ppe_types", itcd: "gloves", itlb: "Gloves", itvl: "gloves", srt: 2, sts: "active", is_sys: true, crat: nowIso(), upat: nowIso() },
];
