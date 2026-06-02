"use client";

import { http, unwrap, apiErrMsg } from "@/api/http";

/* =========================================================
   TYPES
========================================================= */

export type OrgMasterStatus = "active" | "inactive";
export type OrgMasterStatusFilter = "all" | "active" | "inactive";
export type OrgMasterScope = "system" | "tenant" | "org";

export type OrgMasterGroup = {
  id: string;
  label: string;
  seq: number;
};

export type OrgMasterDef = {
  key: string;
  label: string;
  description?: string;
  groupId: string;
  seq: number;
  valueMode: "code" | "value";
  scope: OrgMasterScope;
  isSystem: boolean;
};

export type OrgMasterItemUI = {
  itemUUID: string; // public UUID only
  masterKey: string;

  scope?: OrgMasterScope;

  code: string;
  label: string;
  value?: string;

  sortOrder: number;
  status: OrgMasterStatus;

  tags: string[];
  meta: Record<string, any>;
  isSystem: boolean;
};

export type DropdownOptionUI = { label: string; value: string; code?: string };

/* =========================================================
   DTOs (snake_case)
========================================================= */

type GroupDTO = {
  id: string;
  label: string;
  seq: number;
};

type MasterDefDTO = {
  key: string;
  label: string;
  description?: string;
  group_id: string;
  seq: number;
  value_mode: "code" | "value";
  scope: OrgMasterScope;
  is_system: boolean;
};

type MasterItemDTO = {
  item_uuid: string;
  master_key: string;

  scope?: OrgMasterScope;

  code: string;
  label: string;
  value?: string | null;

  sort_order: number;
  status: OrgMasterStatus;

  tags: string[];
  meta: Record<string, any>;
  is_system: boolean;
};

type MenuDTO = {
  groups: GroupDTO[];
  masters: MasterDefDTO[];
};

type UpsertItemDTO = {
  code: string;
  label: string;
  value?: string | null;
  sort_order?: number;
  status: OrgMasterStatus;
  tags?: string[];
  meta?: Record<string, any>;
};

type DropdownOptionDTO = { value: string; label: string; code?: string };
type DropdownsDTO = {
  dropdowns: Record<string, DropdownOptionDTO[]>;
  missing_keys?: string[];
  empty_keys?: string[];
};

/* =========================================================
   SMALL HTTP HELPERS
========================================================= */

const API_PREFIX = "/org";

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function post<T>(url: string, data?: any, config?: any) {
  try {
    const res = await http.post(url, data, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function put<T>(url: string, data?: any, config?: any) {
  try {
    const res = await http.put(url, data, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function del(url: string, config?: any): Promise<void> {
  try {
    await http.delete(url, config);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* =========================================================
   MAPPERS
========================================================= */

function groupDtoToUI(d: GroupDTO): OrgMasterGroup {
  return { id: d.id, label: d.label, seq: Number(d.seq ?? 0) };
}

function defDtoToUI(d: MasterDefDTO): OrgMasterDef {
  return {
    key: d.key,
    label: d.label,
    description: d.description || "",
    groupId: d.group_id,
    seq: Number(d.seq ?? 0),
    valueMode: d.value_mode || "code",
    scope: (d.scope || "org") as OrgMasterScope,
    isSystem: !!d.is_system,
  };
}

function itemDtoToUI(d: MasterItemDTO): OrgMasterItemUI {
  return {
    itemUUID: d.item_uuid,
    masterKey: d.master_key,

    scope: d.scope,

    code: d.code || "",
    label: d.label || "",
    value: d.value ?? "",

    sortOrder: Number(d.sort_order ?? 0),
    status: (d.status || "active") as OrgMasterStatus,

    tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
    meta: d.meta && typeof d.meta === "object" ? d.meta : {},
    isSystem: !!d.is_system,
  };
}

function uiToUpsertDTO(u: OrgMasterItemUI): UpsertItemDTO {
  return {
    code: u.code ?? "",
    label: u.label ?? "",
    value: u.value ? String(u.value) : null,
    sort_order: Number(u.sortOrder ?? 0),
    status: (u.status || "active") as OrgMasterStatus,
    tags: Array.isArray(u.tags) ? u.tags.map(String) : [],
    meta: u.meta && typeof u.meta === "object" ? u.meta : {},
  };
}

/* =========================================================
   API
========================================================= */

let _menuCache: { groups: OrgMasterGroup[]; masters: OrgMasterDef[] } | null = null;

export const orgMasterData = {
  async getMenu(): Promise<{ groups: OrgMasterGroup[]; masters: OrgMasterDef[] }> {
    const dto = await get<MenuDTO>(`${API_PREFIX}/orgmasters/menu`);

    const groups = Array.isArray(dto?.groups)
      ? dto.groups.map(groupDtoToUI).sort((a, b) => a.seq - b.seq)
      : [];
    const masters = Array.isArray(dto?.masters)
      ? dto.masters.map(defDtoToUI).sort((a, b) => a.seq - b.seq)
      : [];

    _menuCache = { groups, masters };
    return { groups, masters };
  },

  async getMasterDef(masterKey: string): Promise<OrgMasterDef | null> {
    if (!_menuCache) {
      try {
        await this.getMenu();
      } catch {
        // ignore
      }
    }
    return _menuCache?.masters.find((m) => m.key === masterKey) || null;
  },

  async listItems(
    masterKey: string,
    opts?: { q?: string; status?: OrgMasterStatusFilter }
  ): Promise<OrgMasterItemUI[]> {
    const q = (opts?.q || "").trim();
    const status = (opts?.status || "all") as OrgMasterStatusFilter;

    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (status) qs.set("status", status);

    const dto = await get<MasterItemDTO[]>(
      `${API_PREFIX}/orgmasters/${encodeURIComponent(masterKey)}/items?${qs.toString()}`
    );

    return Array.isArray(dto) ? dto.map(itemDtoToUI) : [];
  },

  async createItem(masterKey: string, payload: OrgMasterItemUI): Promise<OrgMasterItemUI> {
    const body = uiToUpsertDTO(payload);
    const dto = await post<MasterItemDTO>(
      `${API_PREFIX}/orgmasters/${encodeURIComponent(masterKey)}/items`,
      body
    );
    return itemDtoToUI(dto);
  },

  async updateItem(itemUUID: string, payload: OrgMasterItemUI): Promise<OrgMasterItemUI> {
    const body = uiToUpsertDTO(payload);
    const dto = await put<MasterItemDTO>(
      `${API_PREFIX}/orgmasters/items/${encodeURIComponent(itemUUID)}`,
      body
    );
    return itemDtoToUI(dto);
  },

  async upsertItem(payload: Partial<OrgMasterItemUI> & { masterKey: string }): Promise<OrgMasterItemUI> {
    const item: OrgMasterItemUI = {
      itemUUID: payload.itemUUID || "",
      masterKey: payload.masterKey,

      scope: payload.scope,

      code: payload.code || "",
      label: payload.label || "",
      value: payload.value || "",

      sortOrder: Number(payload.sortOrder ?? 0),
      status: (payload.status || "active") as OrgMasterStatus,

      tags: Array.isArray(payload.tags) ? payload.tags.map(String) : [],
      meta: payload.meta && typeof payload.meta === "object" ? payload.meta : {},
      isSystem: !!payload.isSystem,
    };

    if (item.itemUUID) return this.updateItem(item.itemUUID, item);
    return this.createItem(item.masterKey, item);
  },

  async deleteItem(itemUUID: string): Promise<void> {
    await del(`${API_PREFIX}/orgmasters/items/${encodeURIComponent(itemUUID)}`);
  },

  // ✅ NEW: runtime dropdown options (UUID-based) from /org/dropdowns
  async getDropdown(masterKey: string, status: "active" | "inactive" | "all" = "active"): Promise<DropdownOptionUI[]> {
    const qs = new URLSearchParams();
    qs.set("keys", masterKey);
    qs.set("status", status);

    const dto = await get<DropdownsDTO>(`${API_PREFIX}/dropdowns?${qs.toString()}`);
    const list = dto?.dropdowns?.[masterKey] || [];
    return Array.isArray(list) ? list.map((x) => ({ label: x.label, value: x.value, code: x.code })) : [];
  },

  async getDropdowns(keys: string[], status: "active" | "inactive" | "all" = "active"): Promise<Record<string, DropdownOptionUI[]>> {
    const qs = new URLSearchParams();
    qs.set("keys", keys.join(","));
    qs.set("status", status);

    const dto = await get<DropdownsDTO>(`${API_PREFIX}/dropdowns?${qs.toString()}`);
    const out: Record<string, DropdownOptionUI[]> = {};
    const dd = dto?.dropdowns || {};
    for (const k of Object.keys(dd)) {
      out[k] = (dd[k] || []).map((x) => ({ label: x.label, value: x.value, code: x.code }));
    }
    return out;
  },
};
