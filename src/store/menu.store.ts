// src/store/menu.store.ts

import { create } from "zustand";
import type { MenuItem } from "@/config/menuConfig";

// enable via:
// localStorage.setItem("dbg:menu", "0"); location.reload();
const MENU_DBG =
  import.meta.env.DEV && localStorage.getItem("dbg:menu") === "1";

function mlog(...a: any[]) {
  if (MENU_DBG) console.log("[menu.store]", ...a);
}

export type MenuLayoutMode = "left" | "top";

type ModuleTile = {
  key: string;
  label: string;
  desc?: string;
  details?: string;
  icon?: string;
  route?: string;
};

interface MenuStore {
  activeModule: string;
  workingModule: string;
  menus: MenuItem[];
  loading: boolean;
  modulesLoading: boolean;
  initialized: boolean;
  lastFetchedModule: string | null;
  authorizedModules: ModuleTile[];

  menuLayout: MenuLayoutMode;
  setMenuLayout: (mode: MenuLayoutMode) => void;
  toggleMenuLayout: () => void;

  setActiveModule: (mod: string) => void;
  setWorkingModule: (label: string) => void;
  initializeFromAuthorizedModules: () => Promise<void>;
  fetchMenus: (mod?: string) => Promise<void>;
  resetMenuState: () => void;
}

function normalizeModuleKey(v: unknown) {
  return String(v || "")
    .toLowerCase()
    .trim();
}

function normalizeText(v: unknown) {
  return String(v || "").trim();
}

function getStoredMenuLayout(): MenuLayoutMode {
  const raw = localStorage.getItem("menuLayout");
  return raw === "left" ? "left" : "top";
}

export const useMenuStore = create<MenuStore>((set, get) => ({
  activeModule: normalizeModuleKey(localStorage.getItem("activeModule")),
  workingModule: normalizeText(localStorage.getItem("workingModule")),
  menus: [],
  loading: false,
  modulesLoading: false,
  initialized: false,
  lastFetchedModule: null,
  authorizedModules: [],

  menuLayout: getStoredMenuLayout(),

  setMenuLayout: (mode) => {
    const next: MenuLayoutMode = mode === "top" ? "top" : "left";
    localStorage.setItem("menuLayout", next);
    set({ menuLayout: next });
  },

  toggleMenuLayout: () => {
    const current = get().menuLayout;
    const next: MenuLayoutMode = current === "left" ? "top" : "left";
    localStorage.setItem("menuLayout", next);
    set({ menuLayout: next });
  },

  setActiveModule: (mod: string) => {
    const next = normalizeModuleKey(mod);

    localStorage.setItem("activeModule", next);

    set({
      activeModule: next,
      menus: [],
      lastFetchedModule: null,
    });
  },

  setWorkingModule: (label: string) => {
    const next = normalizeText(label);

    localStorage.setItem("workingModule", next);

    set({
      workingModule: next,
    });
  },

  resetMenuState: () => {
    set({
      menus: [],
      loading: false,
      lastFetchedModule: null,
    });
  },

  // Backend call removed
  initializeFromAuthorizedModules: async () => {
    set({
      authorizedModules: [],
      initialized: true,
      modulesLoading: false,
    });
  },

  // Backend call removed
  fetchMenus: async (_mod?: string) => {
    set({
      menus: [],
      loading: false,
      lastFetchedModule: null,
    });
  },
}));

if (MENU_DBG) {
  useMenuStore.subscribe((s) => {
    console.log("[menu.store][state]", {
      activeModule: s.activeModule,
      workingModule: s.workingModule,
      loading: s.loading,
      modulesLoading: s.modulesLoading,
      initialized: s.initialized,
      lastFetchedModule: s.lastFetchedModule,
      menusLen: s.menus?.length ?? 0,
      authorizedModulesLen: s.authorizedModules?.length ?? 0,
      menuLayout: s.menuLayout,
    });
  });
}