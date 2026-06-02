// src/views/profile/settings/settings.api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import { http, unwrap } from "@/api/http";
import type {
  SaveUserSettingsPayload,
  SettingsMenuItem,
  UserSettingsDTO,
} from "./settings.types";

const API_PREFIX = "/profile/settings";

export async function getUserSettings(): Promise<UserSettingsDTO> {
  try {
    const res = await reactHttp.get(`${API_PREFIX}`);
    const dto = unwrapNode<any>(res);

    return {
      rows: Array.isArray(dto?.rows) ? dto.rows : Array.isArray(dto) ? dto : [],
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function saveUserSettings(
  payload: SaveUserSettingsPayload,
): Promise<void> {
  try {
    await reactHttp.put(`${API_PREFIX}`, payload);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listMenusByModule(
  moduleKey: string,
): Promise<SettingsMenuItem[]> {
  try {
    if (!moduleKey) return [];

    const res = await http.post("/menu/", { module: moduleKey });
    const dto: any = unwrap(res);

    const raw = dto?.menus ?? dto?.data?.menus;
    return Array.isArray(raw) ? raw : [];
  } catch (e: any) {
    throw new Error(e?.message || "Failed to load menus");
  }
}

export async function getNotificationMenuSelections(): Promise<string[]> {
  try {
    const res = await reactHttp.get(`${API_PREFIX}/notifications`);
    const dto = unwrapNode<any>(res);
    const rows = dto?.menu_ids ?? dto?.rows ?? dto ?? [];
    return Array.isArray(rows) ? rows.map((x: any) => String(x)) : [];
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function saveNotificationMenuSelections(
  menu_ids: string[],
): Promise<void> {
  try {
    await reactHttp.put(`${API_PREFIX}/notifications`, { menu_ids });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}