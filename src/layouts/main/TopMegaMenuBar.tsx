// src/layouts/main/TopMegaMenuBar.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import ProfileMenu from "@/views/profile/ProfileMenu/ProfileMenu";
import type { MenuItem } from "@/config/menuConfig";
import { useMenuStore } from "@/store/menu.store";
import { useThemeStore } from "@/store/theme.store";
import AppLogo from "@/brand/AppLogo";
import CompanyLogo from "@/brand/CompanyLogo";


type MainMenuKey = string;
type GroupedMenus = Record<MainMenuKey, Record<string, MenuItem[]>>;

interface TopMegaMenuBarProps {
  menus: MenuItem[];
  loading: boolean;
}

function cleanKey(str: string) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function safeRoute(route: string) {
  if (!route) return "/";
  return route.startsWith("/") ? route : `/${route}`;
}

function getGroupCols(count: number) {
  if (count <= 3) return 1;
  if (count <= 6) return 2;
  return 3;
}

export default function TopMegaMenuBar({
  menus,
  loading,
}: TopMegaMenuBarProps) {
  const location = useLocation();
  const activeRoute = location.pathname;

  const { activeModule } = useMenuStore();
  const { theme } = useThemeStore();

  const mainMenuTextClass = theme === "light" ? "text-black" : "text-white";
  const menuBtnTextClass = theme === "dark" ? "text-white" : "text-black";

  const rootRef = useRef<HTMLDivElement>(null);
  const centerWrapRef = useRef<HTMLDivElement>(null);
  const measureRailRef = useRef<HTMLDivElement>(null);
  const groupRailRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const measureBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [openMain, setOpenMain] = useState<string | null>(null);
  const [overflowOpen, setOverflowOpen] = useState(false);

  const [visibleMainKeys, setVisibleMainKeys] = useState<string[]>([]);
  const [overflowMainKeys, setOverflowMainKeys] = useState<string[]>([]);

  const [canGroupLeft, setCanGroupLeft] = useState(false);
  const [canGroupRight, setCanGroupRight] = useState(false);

  const [overflowPos, setOverflowPos] = useState({
    top: 0,
    right: 0,
    width: 280,
  });

  const groupedMenus = useMemo<GroupedMenus>(() => {
    const acc: GroupedMenus = {};

    menus.forEach((m) => {
      const main = m.mainmenu || "Others";
      const grp = m.menu_group || "Others";

      if (!acc[main]) acc[main] = {};
      if (!acc[main][grp]) acc[main][grp] = [];
      acc[main][grp].push(m);
    });

    return acc;
  }, [menus]);

  const mainKeys = useMemo(() => Object.keys(groupedMenus), [groupedMenus]);

  const updateGroupArrows = () => {
    const el = groupRailRef.current;
    if (!el) return;
    setCanGroupLeft(el.scrollLeft > 0);
    setCanGroupRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  const updateOverflowPos = () => {
    const el = moreBtnRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();

    setOverflowPos({
      top: rect.bottom + 8,
      right: Math.max(12, window.innerWidth - rect.right),
      width: 280,
    });
  };

  const measureVisibleMenus = () => {
    const wrapEl = centerWrapRef.current;
    if (!wrapEl || !mainKeys.length) {
      setVisibleMainKeys(mainKeys);
      setOverflowMainKeys([]);
      return;
    }

    const fullWidth = wrapEl.clientWidth;
    const gap = 8;
    const moreBtnWidth = 52;

    const widths = mainKeys.map(
      (key) => measureBtnRefs.current[key]?.offsetWidth || 100,
    );

    let used = 0;
    let fitCount = 0;

    for (let i = 0; i < widths.length; i++) {
      const next = widths[i] + (i === 0 ? 0 : gap);
      if (used + next <= fullWidth) {
        used += next;
        fitCount = i + 1;
      } else {
        break;
      }
    }

    if (fitCount === mainKeys.length) {
      setVisibleMainKeys(mainKeys);
      setOverflowMainKeys([]);
      return;
    }

    used = 0;
    fitCount = 0;
    const availableWithMenuBtn = Math.max(fullWidth - moreBtnWidth, 80);

    for (let i = 0; i < widths.length; i++) {
      const next = widths[i] + (i === 0 ? 0 : gap);
      if (used + next <= availableWithMenuBtn) {
        used += next;
        fitCount = i + 1;
      } else {
        break;
      }
    }

    if (fitCount < 1) fitCount = 1;

    setVisibleMainKeys(mainKeys.slice(0, fitCount));
    setOverflowMainKeys(mainKeys.slice(fitCount));
  };

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) {
        setOpenMain(null);
        setOverflowOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    setOpenMain(null);
    setOverflowOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      measureVisibleMenus();
      updateGroupArrows();
    }, 40);

    const t2 = window.setTimeout(() => {
      measureVisibleMenus();
      updateGroupArrows();
    }, 220);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [menus, mainKeys.length, activeRoute]);

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      measureVisibleMenus();
    });

    if (centerWrapRef.current) ro.observe(centerWrapRef.current);
    if (measureRailRef.current) ro.observe(measureRailRef.current);

    window.addEventListener("resize", measureVisibleMenus);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureVisibleMenus);
    };
  }, [mainKeys]);

  useEffect(() => {
    updateGroupArrows();
    const el = groupRailRef.current;
    if (!el) return;

    const onScroll = () => updateGroupArrows();
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(updateGroupArrows);
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [openMain, groupedMenus]);

  useEffect(() => {
    if (!overflowOpen) return;

    updateOverflowPos();

    const onChange = () => updateOverflowPos();

    window.addEventListener("resize", onChange);
    window.addEventListener("scroll", onChange, true);

    return () => {
      window.removeEventListener("resize", onChange);
      window.removeEventListener("scroll", onChange, true);
    };
  }, [overflowOpen]);

  const activeMain = useMemo(() => {
    for (const main of mainKeys) {
      const groups = groupedMenus[main] ?? {};
      const hit = Object.values(groups)
        .flat()
        .some(
          (x) => safeRoute(x.route) === activeRoute || x.route === activeRoute,
        );

      if (hit) return main;
    }
    return null;
  }, [groupedMenus, mainKeys, activeRoute]);

  const hiddenHasActive = overflowMainKeys.includes(activeMain || "");
  const hiddenHasOpen = overflowMainKeys.includes(openMain || "");

  const handleMainClick = (main: string) => {
    setOverflowOpen(false);
    setOpenMain((prev) => (prev === main ? null : main));
  };

  const openedGroups = openMain ? (groupedMenus[openMain] ?? {}) : {};
  const safeModule = cleanKey(activeModule);

  const scrollGroupStep = 360;

  const scrollGroupLeft = () =>
    groupRailRef.current?.scrollBy({
      left: -scrollGroupStep,
      behavior: "smooth",
    });

  const scrollGroupRight = () =>
    groupRailRef.current?.scrollBy({
      left: scrollGroupStep,
      behavior: "smooth",
    });

  const GroupArrowBtn = ({
    dir,
    onClick,
  }: {
    dir: "left" | "right";
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="
        h-8 w-8 shrink-0 rounded-md border
        flex items-center justify-center
        transition-colors
        bg-[hsl(var(--background))]
        border-[hsl(var(--border))]
        text-[hsl(var(--foreground))]
        hover:bg-[hsl(var(--foreground))/0.06]
      "
    >
      {dir === "left" ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
    </button>
  );

  const renderVisibleMainButton = (mainmenu: string) => {
    const groups = groupedMenus[mainmenu] ?? {};
    const isAnySubActive = Object.values(groups)
      .flat()
      .some(
        (x) => safeRoute(x.route) === activeRoute || x.route === activeRoute,
      );

    const isOpen = openMain === mainmenu;
    const safeMain = cleanKey(mainmenu);
    const imgSrc = `/assets/icons/${safeModule}${safeMain}.png`;

    return (
      <button
        key={mainmenu}
        type="button"
        onClick={() => handleMainClick(mainmenu)}
        title={mainmenu}
        className={`
          h-[46px]
          mt-4
          px-2.5 md:px-3
          rounded-t-md
          inline-flex items-center gap-2
          whitespace-nowrap
          transition-colors
          border border-transparent
          shrink-0
          ${
            isOpen
              ? `bg-[hsl(var(--background))] text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30 border-b-[hsl(var(--background))] relative top-px`
              : isAnySubActive
                ? `bg-[hsl(var(--foreground))/0.05] ${mainMenuTextClass}`
                : `${mainMenuTextClass} hover:bg-[hsl(var(--foreground))/0.05]`
          }
        `}
      >
        <img
          src={imgSrc}
          alt={mainmenu}
          className="w-5 h-5 rounded-sm object-cover shrink-0"
          draggable={false}
        />
        <span className="text-[11px] md:text-[12px] font-medium">
          {mainmenu}
        </span>
      </button>
    );
  };

  const renderMeasureMainButton = (mainmenu: string) => {
    const safeMain = cleanKey(mainmenu);
    const imgSrc = `/assets/icons/${safeModule}${safeMain}.png`;

    return (
      <button
        key={`measure_${mainmenu}`}
        ref={(el) => {
          measureBtnRefs.current[mainmenu] = el;
        }}
        type="button"
        className="
          h-[46px]
          px-2.5 md:px-3
          rounded-t-md
          inline-flex items-center gap-2
          whitespace-nowrap
          border border-transparent
          shrink-0
        "
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={imgSrc}
          alt=""
          className="w-5 h-5 rounded-sm object-cover shrink-0"
          draggable={false}
          onLoad={() => measureVisibleMenus()}
        />
        <span className="text-[11px] md:text-[12px] font-medium">
          {mainmenu}
        </span>
      </button>
    );
  };

  if (loading) {
    return (
      <div ref={rootRef} className="relative z-[300]">
        <div className="h-[60px] border-b border-[hsl(var(--border))] sidebar-glass">
          <div className="h-full grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-3 md:px-4">
            <div className="min-w-0 flex items-center justify-self-start">
              <CompanyLogo />
            </div>

            <div className="flex items-center justify-center text-xs text-[hsl(var(--muted-foreground))]">
              Loading menus...
            </div>

            <div className="min-w-0 flex items-center justify-self-end">
              <ProfileMenu />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative z-[300]">
      <div className="h-[60px] border-b border-[hsl(var(--border))] sidebar-glass shadow-sm">
        <div className="h-full grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 md:px-4">
          <div className="min-w-0 flex items-center justify-self-start shrink-0">
            <CompanyLogo />
          </div>

          <div
            ref={centerWrapRef}
            className="min-w-0 h-full flex items-center justify-center overflow-hidden"
          >
            <div className="min-w-0 max-w-full h-full flex items-center justify-start gap-2 overflow-hidden">
              {visibleMainKeys.map((mainmenu) =>
                renderVisibleMainButton(mainmenu),
              )}

              {!!overflowMainKeys.length && (
                <div className="relative shrink-0">
                  <button
                    ref={moreBtnRef}
                    type="button"
                    onClick={() => {
                      if (!overflowOpen) updateOverflowPos();
                      setOverflowOpen((v) => !v);
                    }}
                    className={`
                      h-[38px] mt-4 px-3 rounded-md border
                      inline-flex items-center gap-2 shrink-0
                      transition-colors
                      ${
                        overflowOpen || hiddenHasActive || hiddenHasOpen
                          ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30"
                          : `bg-[hsl(var(--background))] ${menuBtnTextClass} border-[hsl(var(--border))] hover:bg-[hsl(var(--foreground))/0.05]`
                      }
                    `}
                    title="More menus"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 flex items-center justify-self-end shrink-0">
            <ProfileMenu />
          </div>
        </div>
      </div>

      <div
        ref={measureRailRef}
        className="
          absolute -top-[10000px] left-0
          opacity-0 pointer-events-none
          whitespace-nowrap
        "
      >
        <div className="flex items-center gap-2">
          {mainKeys.map((mainmenu) => renderMeasureMainButton(mainmenu))}
        </div>
      </div>

      {typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <AnimatePresence>
            {overflowOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.14 }}
                className="
                  fixed z-[99999]
                  rounded-xl border
                  border-[hsl(var(--border))]
                  bg-[hsl(var(--background))]
                  shadow-2xl
                  p-2
                "
                style={{
                  top: overflowPos.top,
                  right: overflowPos.right,
                  width: overflowPos.width,
                }}
              >
                <div className="max-h-[320px] overflow-y-auto space-y-1">
                  {overflowMainKeys.map((mainmenu) => {
                    const groups = groupedMenus[mainmenu] ?? {};
                    const isAnySubActive = Object.values(groups)
                      .flat()
                      .some(
                        (x) =>
                          safeRoute(x.route) === activeRoute ||
                          x.route === activeRoute,
                      );

                    const safeMain = cleanKey(mainmenu);
                    const imgSrc = `/assets/icons/${safeModule}${safeMain}.png`;

                    return (
                      <button
                        key={`overflow_${mainmenu}`}
                        type="button"
                        onClick={() => handleMainClick(mainmenu)}
                        className={`
                          w-full rounded-lg border px-3 py-2
                          flex items-center gap-2 text-left
                          transition-colors
                          ${
                            openMain === mainmenu
                              ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30"
                              : isAnySubActive
                                ? "bg-[hsl(var(--foreground))/0.05] border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
                                : "bg-transparent border-transparent text-[hsl(var(--foreground))] hover:bg-[hsl(var(--foreground))/0.05]"
                          }
                        `}
                      >
                        <img
                          src={imgSrc}
                          alt={mainmenu}
                          className="w-5 h-5 rounded-sm object-cover shrink-0"
                          draggable={false}
                        />
                        <span className="text-[12px] font-medium truncate">
                          {mainmenu}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      <AnimatePresence>
        {openMain && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="
              absolute left-0 top-[60px] w-full
              z-[900]
              bg-[hsl(var(--background))]
              border-b border-x border-[hsl(var(--border))]
              shadow-lg
            "
          >
            <div className="h-[250px] px-3 md:px-4 py-2.5">
              {!!Object.keys(openedGroups).length && (
                <div className="h-full flex items-stretch gap-2 md:gap-3">
                  <div className="w-8 flex items-center justify-center shrink-0">
                    {canGroupLeft && (
                      <GroupArrowBtn dir="left" onClick={scrollGroupLeft} />
                    )}
                  </div>

                  <div
                    ref={groupRailRef}
                    className="h-full flex-1 min-w-0 flex items-stretch gap-2 md:gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {Object.entries(openedGroups).map(([grp, items]) => {
                      const cols = getGroupCols(items.length);

                      return (
                        <div
                          key={grp}
                          className="
                            h-full
                            shrink-0
                            min-w-[220px]
                            max-w-[420px]
                            rounded-md
                            border border-[hsl(var(--border))]/80
                            bg-[hsl(var(--foreground))/0.02]
                            overflow-hidden
                            flex flex-col
                          "
                        >
                          <div className="flex-1 p-2 overflow-hidden">
                            <div
                              className="grid gap-0.5 h-full"
                              style={{
                                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                                gridTemplateRows: "repeat(3, minmax(0, 1fr))",
                                gridAutoFlow: "column",
                              }}
                            >
                              {items.map((sub) => {
                                const to = safeRoute(sub.route);
                                const active =
                                  activeRoute === sub.route ||
                                  activeRoute === to;

                                return (
                                  <Link
                                    key={sub.id}
                                    to={to}
                                    onClick={() => {
                                      setOpenMain(null);
                                      setOverflowOpen(false);
                                    }}
                                    className={`
                                      min-h-0 h-full
                                      rounded-md
                                      px-2 pt-1.5
                                      border
                                      transition-colors
                                      flex flex-col justify-start overflow-hidden
                                      ${
                                        active
                                          ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30"
                                          : "bg-transparent text-[hsl(var(--muted-foreground))] border-transparent hover:bg-[hsl(var(--foreground))/0.06] hover:text-[hsl(var(--foreground))] hover:border-[hsl(var(--border))]"
                                      }
                                    `}
                                  >
                                    <span
                                      className="text-[11px] md:text-[12px] font-medium leading-tight overflow-hidden"
                                      style={{
                                        display: "-webkit-box",
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: "vertical",
                                      }}
                                    >
                                      {sub.submenulabel}
                                    </span>

                                    <span className="text-[9px] md:text-[10px] opacity-60 mt-1 truncate">
                                      {sub.id}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>

                          <div className="border-t border-[hsl(var(--border))] px-2 py-0.5 text-center text-[10px] md:text-[11px] font-medium text-white dark:text-black bg-[hsl(var(--primary))]">
                            {grp}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="w-8 flex items-center justify-center shrink-0">
                    {canGroupRight && (
                      <GroupArrowBtn dir="right" onClick={scrollGroupRight} />
                    )}
                  </div>
                </div>
              )}

              {!Object.keys(openedGroups).length && (
                <div className="h-full flex items-center justify-center text-xs text-[hsl(var(--muted-foreground))]">
                  No menu groups found.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}