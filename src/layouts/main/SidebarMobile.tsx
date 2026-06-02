// hrm-frontend/src/layouts/main/SidebarMobile.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight } from "lucide-react";
import { useLayoutStore } from "@/store/layout.store";
import type { MenuItem } from "@/config/menuConfig";
import ProfileMenu from "@/views/profile/ProfileMenu/ProfileMenu";
import AppLogo from "@/brand/AppLogo";
type GroupedMenus = Record<string, Record<string, MenuItem[]>>;

interface Props {
  groupedMenus: GroupedMenus;
  mainKeys: string[];
  handleSubClick: (route: string) => void;
}

export default function SidebarMobile({
  groupedMenus,
  mainKeys,
  handleSubClick,
}: Props) {
  const { closeMobileSidebar } = useLayoutStore();

  const [activeMain, setActiveMain] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (k: string) =>
    setOpenGroups((p) => ({ ...p, [k]: !p[k] }));

  return (
    <motion.div
      className="
        h-full w-[250px] flex flex-col
        sidebar-glass
        bg-[#142d55]/90
        text-[hsl(var(--foreground))]
        border-r border-[hsl(var(--border))]
      "
    >
      {/* ===== HEADER (LOGO CENTERED, CLOSE BUTTON VISIBLE) ===== */}
      <div
        className="
          h-[60px] relative flex items-center justify-center
          border-b border-[hsl(var(--border))]
        "
      >
        <div className="flex flex-col items-center">
          <AppLogo size={32} />
        </div>

        {/* Close button – absolute right, high contrast */}
        <button
          onClick={closeMobileSidebar}
          className="
            absolute right-3
            p-1.5 rounded-md
            bg-black/40 hover:bg-black/60
            text-white
          "
        >
          <X size={18} />
        </button>
      </div>

      {/* ===== MAIN MENU AREA (SCROLLABLE) ===== */}
      <div className="flex-1 overflow-y-auto px-2 py-4">
        {mainKeys.map((main) => {
          const groups = groupedMenus[main] ?? {};
          const isOpen = activeMain === main;

          return (
            <div key={main} className="mb-1">
              <button
                className="
                  w-full flex items-center justify-between
                  px-3 py-2 rounded-md text-sm
                  hover:bg-[hsl(var(--foreground))/0.08]
                "
                onClick={() => setActiveMain(isOpen ? null : main)}
              >
                {main}
                <ChevronRight
                  size={16}
                  className={
                    isOpen
                      ? "rotate-90 transition-transform"
                      : "transition-transform"
                  }
                />
              </button>

              {/* SUB GROUPS */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="ml-5 space-y-1"
                  >
                    {Object.entries(groups).map(([gLabel, items]) => {
                      const key = `${main}-${gLabel}`;
                      const open = openGroups[key];

                      return (
                        <div key={key}>
                          <button
                            onClick={() => toggleGroup(key)}
                            className="
                              w-full flex items-center justify-between
                              px-2 py-1 text-xs rounded
                              hover:bg-[hsl(var(--foreground))/0.08]
                            "
                          >
                            {gLabel}
                            <ChevronRight
                              size={14}
                              className={
                                open
                                  ? "rotate-90 transition-transform"
                                  : "transition-transform"
                              }
                            />
                          </button>

                          {/* SUBMENU ITEMS */}
                          <AnimatePresence>
                            {open && (
                              <motion.ul
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="ml-4"
                              >
                                {items.map((sub) => (
                                  <li key={sub.id}>
                                    <button
                                      className="
                                        block w-full text-left
                                        px-2 py-1.5 text-xs rounded
                                        hover:bg-[hsl(var(--foreground))/0.08]
                                      "
                                      onClick={() => {
                                        handleSubClick(sub.route);
                                        closeMobileSidebar();
                                      }}
                                    >
                                      {sub.submenulabel}
                                    </button>
                                  </li>
                                ))}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* ===== BOTTOM PROFILE (CENTERED, FIXED AREA) ===== */}
      <div
        className="
          h-[70px]
          border-t border-[hsl(var(--border))]
          flex items-center justify-center
          pb-2
        "
      >
        <ProfileMenu />
      </div>
    </motion.div>
  );
}
