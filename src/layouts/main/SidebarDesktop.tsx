// HrFrontend/src/layouts/main/SidebarDesktop.tsx

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, X } from "lucide-react";
import ProfileMenu from "@/views/profile/ProfileMenu/ProfileMenu";
import { useLayoutStore } from "@/store/layout.store";
import { Link } from "react-router-dom";
import { useMenuStore } from "@/store/menu.store";
import AppLogo from "@/brand/AppLogo";

import { hrMenu } from "@/store/hrmenu";

type MenuItem = (typeof hrMenu)[number];

function safeRoute(route: string) {
  if (!route) return "/";
  return route.startsWith("/") ? route : `/${route}`;
}


function buildIconName(activeModule: string, mainmenu: string) {
  const clean = (str: string) =>
    str.toLowerCase().replace(/[^a-z0-9]/g, "");

  return `/assets/icons/${'peoplehr'}${clean(mainmenu)}.png`;
}


export default function SidebarDesktop({
  activeRoute,
  handleSubClick,
}: {
  activeRoute: string;
  handleSubClick: (route: string) => void;
}) {
  const {
    desktopSidebarOpen,
    openDesktopMenu,
    toggleDesktopMenu,
    closeDesktopMenu,
  } = useLayoutStore();

  const { activeModule } = useMenuStore();

  const railRef = useRef<HTMLDivElement>(null);

  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const scrollStep = 450;

  const scrollUp = () =>
    railRef.current?.scrollBy({ top: -scrollStep, behavior: "smooth" });

  const scrollDown = () =>
    railRef.current?.scrollBy({ top: scrollStep, behavior: "smooth" });

  const updateArrows = () => {
    const el = railRef.current;
    if (!el) return;
    setCanUp(el.scrollTop > 0);
    setCanDown(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  };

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

  // ---------------- GROUPING FROM FLAT MENU ----------------
  const grouped = useMemo(() => {
    const map: Record<string, Record<string, MenuItem[]>> = {};

    hrMenu.forEach((item) => {
      if (!map[item.mainmenu]) map[item.mainmenu] = {};
      if (!map[item.mainmenu][item.menu_group]) {
        map[item.mainmenu][item.menu_group] = [];
      }
      map[item.mainmenu][item.menu_group].push(item);
    });

    return map;
  }, []);

  const mainKeys = useMemo(() => Object.keys(grouped), [grouped]);

  // auto open first group
  const firstGroup = useMemo(() => {
    if (!openDesktopMenu) return null;
    return Object.keys(grouped[openDesktopMenu] ?? {})[0] ?? null;
  }, [openDesktopMenu, grouped]);

  useEffect(() => {
    if (!openDesktopMenu || !firstGroup) return;

    setOpenGroups((prev) => {
      if (prev[firstGroup]) return prev;
      return { ...prev, [firstGroup]: true };
    });
  }, [openDesktopMenu, firstGroup]);

  return (
    <>
      {/* ---------------- LEFT RAIL ---------------- */}
      <motion.div
        animate={{ x: desktopSidebarOpen ? 0 : -60 }}
        transition={{ type: "tween", duration: 0.25 }}
        className="fixed top-0 left-0 w-[60px] h-full z-[9999] sidebar-glass border-r flex flex-col items-center"
      >
        {/* LOGO */}
        <div className="py-2">
          <AppLogo size={34} />
        </div>

        {/* UP */}
        <button
          onClick={scrollUp}
          disabled={!canUp}
          className={`w-full h-[20px] flex items-center justify-center bg-[hsl(var(--primary))]/85 ${canUp ? "hover:bg-[hsl(var(--primary))]" : "opacity-40"
            }`}
        >
          <ChevronUp className="w-4 h-4" />
        </button>

        {/* MENU ICONS */}
        <div
          ref={railRef}
          className="flex-1 w-full overflow-hidden flex flex-col items-center gap-8 py-3"
        >
          {mainKeys.map((main) => {
            const groups = grouped[main] ?? {};

            const isActive = Object.values(groups)
              .flat()
              .some((x) => x.route === activeRoute);

            const isSelected = openDesktopMenu === main;

            const icon = buildIconName(activeModule, main);

            return (
              <div
                key={main}
                className="flex flex-col items-center cursor-pointer "
                onClick={() => toggleDesktopMenu(main)}
              >
                <div
                  className={`w-8 h-8 flex items-center justify-center ${isSelected || isActive
                    ? "ring-1 ring-[hsl(var(--primary))]"
                    : ""
                    }`}
                >
                  <img src={icon} className="w-full h-full rounded object-cover" />
                </div>

                <span
                  className={`text-[10px] mt-1 truncate ${isSelected || isActive
                    ? "text-[hsl(var(--primary))]"
                    : "text-[hsl(var(--muted-foreground))]"
                    }`}
                >
                  {main}
                </span>
              </div>
            );
          })}
        </div>

        {/* DOWN + PROFILE */}
        <div className="w-full flex flex-col items-center gap-3 pb-3">
          <button
            onClick={scrollDown}
            disabled={!canDown}
            className={`w-full h-[20px] flex items-center justify-center bg-[hsl(var(--primary))]/85 ${canDown ? "hover:bg-[hsl(var(--primary))]" : "opacity-40"
              }`}
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          <ProfileMenu />
        </div>
      </motion.div>

      {/* ---------------- RIGHT PANEL ---------------- */}
      <AnimatePresence>
        {openDesktopMenu && desktopSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDesktopMenu}
              className="fixed inset-0 left-[60px] z-[9997]"
            />

            <motion.div
              initial={{ x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -240, opacity: 0 }}
              className="fixed top-0 left-[60px] w-[240px] h-full sidebar-glass z-[9998] flex flex-col"
            >
              {/* HEADER */}
              <div className="h-[60px] px-4 flex justify-between items-center border-b">
                <span className="font-bold text-xl">{openDesktopMenu}</span>
                <button onClick={closeDesktopMenu}>
                  <X size={16} />
                </button>
              </div>

              {/* GROUPS */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
                {Object.entries(grouped[openDesktopMenu] ?? {}).map(
                  ([grp, items]) => {
                    const open = openGroups[grp];

                    return (
                      <div key={grp} className="border-b pb-2">
                        <button
                          onClick={() =>
                            setOpenGroups((p) => ({
                              ...p,
                              [grp]: !p[grp],
                            }))
                          }
                          className="w-full flex justify-between px-2 py-1 text-sm"
                        >
                          {grp}
                          {open ? <ChevronUp /> : <ChevronDown />}
                        </button>

                        <AnimatePresence>
                          {open && (
                            <motion.ul
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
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
                                      className={`block px-3 py-2 rounded ${activeRoute === sub.route
                                        ? "text-[hsl(var(--primary))]"
                                        : "text-[hsl(var(--muted-foreground))]"
                                        }`}
                                    >
                                      {sub.submenulabel}
                                    </Link>
                                  </li>
                                );
                              })}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }
                )}
              </div>

              {/* ACTIONS */}
              <div className="p-3 border-t flex gap-2">
                <button
                  onClick={() => {
                    const gm = grouped[openDesktopMenu] ?? {};
                    const all: Record<string, boolean> = {};
                    Object.keys(gm).forEach((k) => (all[k] = true));
                    setOpenGroups(all);
                  }}
                  className="flex-1 text-xs bg-black/10 rounded p-2"
                >
                  Expand
                </button>

                <button
                  onClick={() => setOpenGroups({})}
                  className="flex-1 text-xs bg-black/10 rounded p-2"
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