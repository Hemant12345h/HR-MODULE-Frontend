// src/store/menu.store.ts
import { create } from "zustand";
import type { MenuItem } from "@/config/menuConfig";
import { http, unwrap } from "@/api/http";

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

  // layout mode for menu rendering
  // later this can come from backend/user preference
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
    mlog("setMenuLayout()", { next });
  },

  toggleMenuLayout: () => {
    const current = get().menuLayout;
    const next: MenuLayoutMode = current === "left" ? "top" : "left";
    localStorage.setItem("menuLayout", next);
    set({ menuLayout: next });
    mlog("toggleMenuLayout()", { current, next });
  },

  setActiveModule: (mod: string) => {
    const next = normalizeModuleKey(mod);
    const current = get().activeModule;

    mlog("setActiveModule()", { current, next, same: current === next });

    if (!next || current === next) return;

    localStorage.setItem("activeModule", next);
    set({
      activeModule: next,
      menus: [],
      lastFetchedModule: null,
    });
  },

  setWorkingModule: (label: string) => {
    const next = normalizeText(label);
    mlog("setWorkingModule()", { label: next });

    localStorage.setItem("workingModule", next);
    set({ workingModule: next });
  },

  resetMenuState: () => {
    set({
      menus: [],
      loading: false,
      lastFetchedModule: null,
    });
    mlog("resetMenuState()");
  },

  initializeFromAuthorizedModules: async () => {
    const state = get();

    if (state.initialized || state.modulesLoading) {
      mlog("initializeFromAuthorizedModules() SKIP", {
        initialized: state.initialized,
        modulesLoading: state.modulesLoading,
      });
      return;
    }

    try {
      set({ modulesLoading: true });
      mlog("API -> POST /menu/modules");

      const res = await http.post("/menu/modules", {});
      const data = unwrap<{ modules?: ModuleTile[] }>(res);

      const modules = Array.isArray(data?.modules) ? data.modules : [];

      mlog("API <- /menu/modules", {
        count: modules.length,
        modules,
      });

      const normalized: ModuleTile[] = modules
        .map((m) => ({
          key: normalizeModuleKey(m?.key || m?.label),
          label: normalizeText(m?.label || m?.key),
          desc: m?.desc || "",
          details: m?.details || "",
          icon: m?.icon || "",
          route: m?.route || "",
        }))
        .filter((m) => m.key);

      const currentActive = normalizeModuleKey(get().activeModule);
      const matchedCurrent = normalized.find((m) => m.key === currentActive);
      const selected = matchedCurrent || normalized[0] || null;

      const nextActive = selected?.key || "";
      const nextWorking = selected?.label || "";

      if (nextActive) localStorage.setItem("activeModule", nextActive);
      else localStorage.removeItem("activeModule");

      if (nextWorking) localStorage.setItem("workingModule", nextWorking);
      else localStorage.removeItem("workingModule");

      set({
        authorizedModules: normalized,
        activeModule: nextActive,
        workingModule: nextWorking,
        initialized: true,
        menus: [],
        lastFetchedModule: null,
      });

      mlog("initializeFromAuthorizedModules() selected", {
        currentActive,
        nextActive,
        nextWorking,
      });
    } catch (err) {
      console.error("[menu.store] Module initialization error:", err);

      localStorage.removeItem("activeModule");
      localStorage.removeItem("workingModule");

      set({
        authorizedModules: [],
        activeModule: "",
        workingModule: "",
        menus: [],
        lastFetchedModule: null,
        initialized: true,
      });
    } finally {
      set({ modulesLoading: false });
    }
  },

  fetchMenus: async (mod?: string) => {
    const state = get();
    const moduleKey = normalizeModuleKey(mod || state.activeModule);

    mlog("fetchMenus() called", {
      arg: mod,
      moduleKey,
      loading: state.loading,
      lastFetchedModule: state.lastFetchedModule,
      activeModule: state.activeModule,
      initialized: state.initialized,
      stack: new Error().stack?.split("\n").slice(0, 4).join("\n"),
    });

    if (!moduleKey) {
      mlog("fetchMenus() SKIP: no moduleKey");
      set({ menus: [], lastFetchedModule: null });
      return;
    }

    if (state.loading) {
      mlog("fetchMenus() SKIP: already loading");
      return;
    }

    if (state.lastFetchedModule === moduleKey) {
      mlog("fetchMenus() SKIP: already fetched this module");
      return;
    }

    try {
      set({ loading: true });
      mlog("API -> POST /menu/", { module: moduleKey });

      const res = await http.post("/menu/", { module: moduleKey });
      const result: any = unwrap(res);

      const raw = result?.menus ?? result?.data?.menus;
      const menus = Array.isArray(raw) ? raw : [];

      mlog("API <- /menu/ response", {
        hasMenusTop: !!result && "menus" in result,
        hasMenusData: !!result?.data,
        rawType: typeof raw,
        rawIsArray: Array.isArray(raw),
        len: menus.length,
        raw,
      });

      set({
        menus,
        lastFetchedModule: moduleKey,
      });
    } catch (err) {
      console.error("[menu.store] Menu load error:", err);
      set({
        menus: [],
        lastFetchedModule: moduleKey,
      });
    } finally {
      set({ loading: false });
      mlog("fetchMenus() done", { moduleKey });
    }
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