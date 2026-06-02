// src/lib/sessionBootstrap.ts
import { http, unwrap } from "@/api/http";
import { reactHttp, unwrapNode } from "@/api/reactAPI";
import { useThemeStore } from "@/store/theme.store";
import { useMenuStore } from "@/store/menu.store";

type UserSettingRow = {
  scope: string;
  key: string;
  value_json: any;
};

type BootstrapResult = {
  ok: boolean;
  landingPath: string;
};

function toMap(rows: UserSettingRow[]) {
  const map = new Map<string, any>();
  (rows || []).forEach((r) => {
    map.set(`${r.scope}::${r.key}`, r.value_json);
  });
  return map;
}

function normalizeTheme(v: any) {
  const s = String(v || "").trim();
  if (
    s === "light" ||
    s === "dark" ||
    s === "ocean" ||
    s === "sunset" ||
    s === "emerald"
  ) {
    return s;
  }
  return "light";
}

function normalizeMenuLayout(v: any): "left" | "top" {
  return String(v || "").trim() === "left" ? "left" : "top";
}

function safeRoute(route: string) {
  const s = String(route || "").trim();
  if (!s) return "/profile/myprofile";
  return s.startsWith("/") ? s : `/${s}`;
}

export async function bootstrapUserSession(): Promise<BootstrapResult> {
  // 1) ensure session exists
  unwrap(await http.get("/auth/session"));

  // 2) load user settings
  const settingsRes = await reactHttp.get("/profile/settings");
  const settingsDto = unwrapNode<any>(settingsRes);
  const rows: UserSettingRow[] = Array.isArray(settingsDto?.rows)
    ? settingsDto.rows
    : [];

  const map = toMap(rows);

  const menuLayout = normalizeMenuLayout(map.get("ui::menu_layout"));
  const theme = normalizeTheme(map.get("ui::theme"));
  const landingModule = String(map.get("ui::landing_module") || "").trim();
  const landingMenuId = String(map.get("ui::landing_route") || "").trim();

  // 3) persist local storage
  localStorage.setItem("menuLayout", menuLayout);
  localStorage.setItem("hrm-ui-theme", theme);

  if (landingModule) localStorage.setItem("landingModule", landingModule);
  else localStorage.removeItem("landingModule");

  if (landingMenuId) localStorage.setItem("landingMenuId", landingMenuId);
  else localStorage.removeItem("landingMenuId");

  // 4) apply stores immediately
  useThemeStore.getState().setTheme(theme);
  useMenuStore.getState().setMenuLayout(menuLayout);

  const currentActiveModule = String(localStorage.getItem("activeModule") || "")
    .toLowerCase()
    .trim();

  if (!currentActiveModule && landingModule) {
    useMenuStore.getState().setActiveModule(landingModule);
  }

  // 5) resolve landing path from module + menu id
  let landingPath = "/profile/myprofile";

  if (landingModule && landingMenuId) {
    try {
      const res = await http.post("/menu/", { module: landingModule });
      const dto: any = unwrap(res);
      const raw = dto?.menus ?? dto?.data?.menus;
      const menus = Array.isArray(raw) ? raw : [];

      const hit = menus.find((m: any) => String(m?.id) === landingMenuId);
      if (hit?.route) {
        landingPath = safeRoute(hit.route);
        localStorage.setItem("landingRoutePath", landingPath);
      } else {
        localStorage.removeItem("landingRoutePath");
      }
    } catch {
      localStorage.removeItem("landingRoutePath");
    }
  } else {
    localStorage.removeItem("landingRoutePath");
  }

  return { ok: true, landingPath };
}
