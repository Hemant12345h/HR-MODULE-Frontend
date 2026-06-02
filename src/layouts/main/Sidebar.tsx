// hrm-frontend/src/layouts/main/Sidebar.tsx
"use client";
import React, { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import SidebarDesktop from "./SidebarDesktop";
import SidebarMobile from "./SidebarMobile";
import type { MenuItem } from "@/config/menuConfig";

interface SidebarProps {
  menus: MenuItem[];
  loading: boolean;
  mobile?: boolean;
}

export default function Sidebar({ menus, loading, mobile }: SidebarProps) {
  /* -----------------------------------------
     RESPONSIVE (still here if you use it later)
  ----------------------------------------- */
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const update = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* -----------------------------------------
     GROUP MENUS
  ----------------------------------------- */
  const groupedMenus = useMemo(() => {
    const acc: Record<string, Record<string, MenuItem[]>> = {};
    menus.forEach((m) => {
      if (!acc[m.mainmenu]) acc[m.mainmenu] = {};
      const g = m.menu_group || "Others";
      if (!acc[m.mainmenu][g]) acc[m.mainmenu][g] = [];
      acc[m.mainmenu][g].push(m);
    });
    return acc;
  }, [menus]);

  const mainKeys = useMemo(() => Object.keys(groupedMenus), [groupedMenus]);

  /* -----------------------------------------
     ROUTING: ACTIVE ROUTE + CLICK HANDLER
  ----------------------------------------- */
  const location = useLocation();
  const navigate = useNavigate();
  const activeRoute = location.pathname;

  const handleSubClick = (route: string) => {
    if (!route) return;
    if (route === activeRoute) return;
    navigate(route);
  };

  /* -----------------------------------------
     RENDER
  ----------------------------------------- */
  if (loading) {
    return <div className="text-center p-4 text-xs">Loading menus…</div>;
  }

  // Force mobile version when parent passes mobile
  if (mobile === true) {
    return (
      <SidebarMobile
        groupedMenus={groupedMenus}
        mainKeys={mainKeys}
        handleSubClick={handleSubClick}
      />
    );
  }

  // Default → desktop sidebar
  return (
    <SidebarDesktop
      groupedMenus={groupedMenus}
      mainKeys={mainKeys}
      activeRoute={activeRoute}
      handleSubClick={handleSubClick}
    />
  );
}
