// src/lib/sessionBootstrap.ts

import { useThemeStore } from "@/store/theme.store";
import { useMenuStore } from "@/store/menu.store";

type BootstrapResult = {
  ok: boolean;
  landingPath: string;
};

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
  // -----------------------------
  // 1. MOCK SESSION (NO API)
  // -----------------------------
  const mockUser = {
    id: "EMP001",
    email: "demo@hr.com",
    name: "Demo User",
    role: "ADMIN",
  };

  localStorage.setItem("user", JSON.stringify(mockUser));

  // -----------------------------
  // 2. MOCK SETTINGS
  // -----------------------------
  const menuLayout = normalizeMenuLayout("left");
  const theme = normalizeTheme("light");

  const landingModule = "peoplehr";
  const landingMenuId = "dashboard";

  localStorage.setItem("menuLayout", menuLayout);
  localStorage.setItem("hrm-ui-theme", theme);
  localStorage.setItem("landingModule", landingModule);
  localStorage.setItem("landingMenuId", landingMenuId);

  // -----------------------------
  // 3. APPLY STORES
  // -----------------------------
  useThemeStore.getState().setTheme(theme);
  useMenuStore.getState().setMenuLayout(menuLayout);
  useMenuStore.getState().setActiveModule(landingModule);

  // -----------------------------
  // 4. MOCK MENU DATA (NO API)
  // -----------------------------
  const mockMenus = [
    {
      id: "dashboard",
      route: "/profile/myprofile",
      mainmenu: "PeopleHR",
      submenulabel: "Dashboard",
    },
  ];

  let landingPath = "/profile/myprofile";

  const hit = mockMenus.find((m) => String(m.id) === landingMenuId);

  if (hit?.route) {
    landingPath = safeRoute(hit.route);
    localStorage.setItem("landingRoutePath", landingPath);
  }

  // -----------------------------
  // 5. DONE
  // -----------------------------
  return {
    ok: true,
    landingPath,
  };
}