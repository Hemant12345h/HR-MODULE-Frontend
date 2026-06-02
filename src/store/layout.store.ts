// hrm-frontend/src/store/layout.store.ts
import { create } from "zustand";

interface LayoutStore {
  /* ------------------ STATES ------------------ */
  desktopSidebarOpen: boolean;      // controls 60px rail (can still be used later)
  mobileSidebarOpen: boolean;       // mobile drawer
  rightSidebar: string | null;      // "tasks" | "calendar" | ...
  showSearch: boolean;

  // which desktop submenu (flyout) is open (null = none)
  openDesktopMenu: string | null;

  /* ------------------ DESKTOP SIDEBAR ------------------ */
  toggleDesktopSidebar: () => void;       // optional collapse of 60px rail
  toggleDesktopMenu: (menu: string) => void; // only flyout
  closeDesktopMenu: () => void;

  /* ------------------ MOBILE SIDEBAR ------------------ */
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;

  /* ------------------ RIGHT SIDEBAR ------------------ */
  toggleRightSidebar: (v: string) => void;

  /* ------------------ SEARCH ------------------ */
  toggleShowSearch: () => void;
}

export const useLayoutStore = create<LayoutStore>((set, get) => ({
  /* ---------------- INITIAL STATES ---------------- */
  desktopSidebarOpen: true,   // 60px rail visible by default
  mobileSidebarOpen: false,
  rightSidebar: null,
  showSearch: false,

  openDesktopMenu: null,

  /* ---------------- DESKTOP MENU LOGIC ---------------- */
  // 👉 Only control which FLYOUT is open. Do NOT touch desktopSidebarOpen.
  toggleDesktopMenu: (menu: string) => {
    const isSame = get().openDesktopMenu === menu;
    set({
      openDesktopMenu: isSame ? null : menu,
    });
  },

  // 👉 Close only the submenu panel, keep main 60px rail visible
  closeDesktopMenu: () =>
    set({
      openDesktopMenu: null,
    }),

  // Optional: if you ever add a button to hide/show the 60px rail itself
  toggleDesktopSidebar: () =>
    set({
      desktopSidebarOpen: !get().desktopSidebarOpen,
    }),

  /* ---------------- MOBILE SIDEBAR LOGIC ---------------- */
  openMobileSidebar: () =>
    set({
      mobileSidebarOpen: true,
      // we don't care about desktopSidebarOpen on mobile,
      // and we just ensure no desktop submenu is open
      openDesktopMenu: null,
    }),

  closeMobileSidebar: () =>
    set({
      mobileSidebarOpen: false,
    }),

  /* ---------------- SEARCH ---------------- */
  toggleShowSearch: () =>
    set({
      showSearch: !get().showSearch,
    }),

  /* ---------------- RIGHT SIDEBAR ---------------- */
  toggleRightSidebar: (v: string) => {
    const same = get().rightSidebar === v;
    set({
      rightSidebar: same ? null : v,
    });
  },
}));
