// hrm-frontend/src/layouts/main/SidebarDesktop.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, X } from "lucide-react";
import ProfileMenu from "@/views/profile/ProfileMenu/ProfileMenu";
import type { MenuItem } from "@/config/menuConfig";
import { useLayoutStore } from "@/store/layout.store";
import { Link } from "react-router-dom";
import { useMenuStore } from "@/store/menu.store";
import AppLogo from "@/brand/AppLogo";

type MainMenuKey = string;
type GroupedMenus = Record<MainMenuKey, Record<string, MenuItem[]>>;

interface SidebarDesktopProps {
  groupedMenus: GroupedMenus;
  mainKeys: MainMenuKey[];
  activeRoute: string;
  handleSubClick: (route: string) => void;
}

function cleanKey(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function safeRoute(route: string) {
  if (!route) return "/";
  return route.startsWith("/") ? route : `/${route}`;
}

export default function SidebarDesktop({
  groupedMenus,
  mainKeys,
  activeRoute,
  handleSubClick,
}: SidebarDesktopProps) {
  const {
    desktopSidebarOpen,
    openDesktopMenu,
    toggleDesktopMenu,
    closeDesktopMenu,
  } = useLayoutStore();

  // console.log("Grouped Menus : " , groupedMenus)
  // console.log("Main Keys : " , mainKeys)

  const { activeModule } = useMenuStore();
  const railRef = useRef<HTMLDivElement>(null);
  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (grp: string) =>
    setOpenGroups((prev) => ({ ...prev, [grp]: !prev[grp] }));

  const updateArrows = () => {
    const el = railRef.current;
    if (!el) return;
    setCanUp(el.scrollTop > 0);
    setCanDown(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  };

  const firstGroup = useMemo(() => {
    if (!openDesktopMenu) return null;
    const gm = groupedMenus?.[openDesktopMenu];
    if (!gm) return null;
    return Object.keys(gm)[0] ?? null;
  }, [openDesktopMenu, groupedMenus]);

  useEffect(() => {
    if (!openDesktopMenu || !firstGroup) return;

    setOpenGroups((prev) => {
      if (prev[firstGroup]) return prev; // ✅ no state change, stops loop
      return { ...prev, [firstGroup]: true };
    });
  }, [openDesktopMenu, firstGroup]);

  useEffect(() => {
    updateArrows();
    const el = railRef.current;
    if (!el) return;

    const onScroll = () => updateArrows();
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, []);

  const scrollStep = 450;

  const scrollUp = () =>
    railRef.current?.scrollBy({ top: -scrollStep, behavior: "smooth" });

  const scrollDown = () =>
    railRef.current?.scrollBy({ top: scrollStep, behavior: "smooth" });

  return (
    <>
      {/* ---------------- LEFT FIXED SIDEBAR 60PX ---------------- */}
      <motion.div
        animate={{ x: desktopSidebarOpen ? 0 : -60 }}
        initial={false}
        transition={{ type: "tween", duration: 0.25 }}
        className="
          fixed top-0 left-0
          w-[60px] h-full
          z-[9999]
          sidebar-glass
          border-r border-[hsl(var(--border))]
          shadow-sm flex flex-col items-center overflow-hidden
        "
      >
        {/* COMPANY LOGO — ALWAYS AT TOP */}
        <div className="flex flex-col items-center py-1">
          <AppLogo size={34}/>
        </div>

        {/* UP ARROW */}
        <button
          onClick={scrollUp}
          disabled={!canUp}
          className={`
            w-full h-[20px] flex items-center justify-center
            text-[hsl(var(--primary-foreground))]
            bg-[hsl(var(--primary))]/85
            ${
              canUp
                ? "hover:bg-[hsl(var(--primary))]"
                : "opacity-40 cursor-not-allowed"
            }
          `}
        >
          <ChevronUp className="w-4 h-4" />
        </button>

        {/* MAIN MENU ICON LIST */}
        <div
          ref={railRef}
          className="
            flex-1 w-full overflow-y-auto
            flex flex-col items-center gap-8 py-3
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          "
        >
          {mainKeys.map((mainmenu) => {
            const groups = groupedMenus[mainmenu] ?? {};

            const isAnySubActive = Object.values(groups)
              .flat()
              .some((x) => x.route === activeRoute);

            const isSelected = openDesktopMenu === mainmenu;

            const safeModule = cleanKey(activeModule);
            const safeMain = cleanKey(mainmenu);

            const imgSrc = `/assets/icons/${safeModule}${safeMain}.png`;

            return (
              <div
                key={mainmenu}
                className="flex flex-col items-center select-none cursor-pointer"
                title={mainmenu}
                onClick={() => toggleDesktopMenu(mainmenu)}
              >
                <button
                  className={`
                    relative w-8 h-8 flex items-center justify-center
                    border-none outline-none p-0 m-0 bg-transparent
                    ${
                      isSelected || isAnySubActive
                        ? "ring-1 ring-[hsl(var(--primary))]"
                        : ""
                    }
                  `}
                  style={{ borderRadius: 0 }}
                >
                  <img
                    src={imgSrc}
                    alt={mainmenu}
                    className="w-full rounded-sm h-full object-cover"
                    draggable={false}
                  />
                </button>

                <span
                  className={`
                    block w-full px-1 mt-1 font-medium text-center text-[10px] text-white truncate
                    ${
                      isSelected || isAnySubActive
                        ? "text-[hsl(var(--primary))]"
                        : "text-[hsl(var(--muted-foreground))]"
                    }
                  `}
                >
                  {mainmenu}
                </span>
              </div>
            );
          })}
        </div>

        {/* DOWN ARROW + PROFILE */}
        <div className="w-full flex flex-col items-center gap-3 pb-3">
          <button
            onClick={scrollDown}
            disabled={!canDown}
            className={`
              w-full h-[20px] flex items-center justify-center
              text-[hsl(var(--primary-foreground))]
              bg-[hsl(var(--primary))]/85
              ${
                canDown
                  ? "hover:bg-[hsl(var(--primary))]"
                  : "opacity-40 cursor-not-allowed"
              }
            `}
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          <ProfileMenu />
        </div>
      </motion.div>

      {/* ---------------- RIGHT FLYOUT PANEL ---------------- */}
      <AnimatePresence>
        {openDesktopMenu && desktopSidebarOpen && (
          <>
            {/* BACKDROP CLICK TO CLOSE */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDesktopMenu}
              className="fixed inset-0 left-[60px] z-[9997] bg-transparent"
            />

            {/* PANEL */}
            <motion.div
              initial={{ x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -240, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="
                fixed top-0 left-[60px]
                w-[240px] h-full
                sidebar-glass
                border-r border-[hsl(var(--border))]
                shadow-lg z-[9998] flex flex-col
              "
            >
              {/* HEADER */}
              <div className="h-[60px] px-4 flex items-center justify-between border-b border-[hsl(var(--border))]">
                <span className="text-xl font-bold">{openDesktopMenu}</span>
                <button
                  onClick={closeDesktopMenu}
                  className="
                    w-7 h-7 border flex items-center justify-center rounded-md
                    text-[hsl(var(--muted-foreground))]
                    bg-[hsl(var(--foreground))/0.02]
                    hover:bg-[hsl(var(--foreground))/0.08]
                  "
                >
                  <X size={16} />
                </button>
              </div>

              {/* ACCORDION GROUPS */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
                {Object.entries(groupedMenus[openDesktopMenu] ?? {}).map(
                  ([grp, items]) => {
                    const open = openGroups[grp] ?? false;

                    return (
                      <div
                        key={grp}
                        className="border-b border-[hsl(var(--border))]/60 pb-2"
                      >
                        <button
                          onClick={() => toggleGroup(grp)}
                          className="
                          w-full flex items-center justify-between px-2 py-1.5
                          text-[13px] font-medium
                          text-[hsl(var(--foreground))]
                          bg-[hsl(var(--foreground))/0.02]
                          hover:bg-[hsl(var(--foreground))/0.06]
                          rounded-md
                        "
                        >
                          {grp}
                          {open ? <ChevronUp /> : <ChevronDown />}
                        </button>

                        <AnimatePresence>
                          {open && (
                            <motion.ul
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              className="pl-2 mt-2 space-y-1"
                            >
                              {items.map((sub) => {
                                const to = safeRoute(sub.route);

                                return (
                                  <li key={sub.id}>
                                    <Link
                                      to={to}
                                      onClick={() => {
                                        handleSubClick?.(to);
                                        closeDesktopMenu();
                                      }}
                                      className={`
                                      block w-full px-3 py-2 rounded-md
                                      hover:bg-[hsl(var(--foreground))/0.06]
                                      ${
                                        activeRoute === sub.route ||
                                        activeRoute === to
                                          ? "text-[hsl(var(--primary))] font-semibold bg-[hsl(var(--foreground))/0.06]"
                                          : "text-[hsl(var(--muted-foreground))]"
                                      }
                                    `}
                                    >
                                      <div className="flex flex-col leading-tight">
                                        <span className="text-[13px]">
                                          {sub.submenulabel}{" "}
                                          <span className="text-[8px] opacity-70">
                                            ({sub.id})
                                          </span>
                                        </span>
                                      </div>
                                    </Link>
                                  </li>
                                );
                              })}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  },
                )}
              </div>

              {/* EXPAND / COLLAPSE */}
              <div className="px-3 py-3 border-t border-[hsl(var(--border))] flex gap-2">
                <button
                  onClick={() => {
                    const gm = groupedMenus[openDesktopMenu] ?? {};
                    const expanded: Record<string, boolean> = {};
                    Object.keys(gm).forEach((g) => (expanded[g] = true));
                    setOpenGroups(expanded);
                  }}
                  className="
                    flex-1 px-3 py-2 text-xs rounded-md font-medium
                    bg-[hsl(var(--foreground))/0.06]
                    hover:bg-[hsl(var(--foreground))/0.14]
                  "
                >
                  Expand
                </button>

                <button
                  onClick={() => setOpenGroups({})}
                  className="
                    flex-1 px-3 py-2 text-xs rounded-md font-medium
                    bg-[hsl(var(--foreground))/0.06]
                    hover:bg-[hsl(var(--foreground))/0.14]
                  "
                >
                  Collapse
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
