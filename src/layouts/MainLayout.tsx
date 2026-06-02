// src\layouts\MainLayout.tsx

"use client";
import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Outlet } from "react-router-dom";
import TopMegaMenuBar from "./main/TopMegaMenuBar";

import Sidebar from "./main/Sidebar";
import RightSidebar from "./main/RightSidebar";
import Footer from "./main/Footer";

import { useNotifStore } from "@/store/notifications.store";
import { useLayoutStore } from "@/store/layout.store";
import { useMenuStore } from "@/store/menu.store";
import { useAppTheme } from "@/hooks/useAppTheme";
import ParticlesPremium from "@/compos/other/Particles";
import LoaderCentered from "@/compos/other/LoaderCentered";

interface Props {
  children?: React.ReactNode;
}

export default function MainLayout(_: Props) {
  const { mobileSidebarOpen, closeMobileSidebar } = useLayoutStore();

  const refreshUnread = useNotifStore((s) => s.refreshUnread);

  const {
    menus,
    loading,
    modulesLoading,
    initialized,
    fetchMenus,
    initializeFromAuthorizedModules,
    activeModule,
    menuLayout,
  } = useMenuStore();

  const { theme, themeTick } = useAppTheme();

  useEffect(() => {
    refreshUnread();
    const t = setInterval(refreshUnread, 5000);
    return () => clearInterval(t);
  }, [refreshUnread]);

  useEffect(() => {
    initializeFromAuthorizedModules();
  }, [initializeFromAuthorizedModules]);

  useEffect(() => {
    if (!initialized) return;
    if (!activeModule) return;
    fetchMenus(activeModule);
  }, [initialized, activeModule, fetchMenus]);

  if (!initialized || modulesLoading || loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <LoaderCentered />
      </div>
    );
  }


return (
  <div className="relative h-screen w-full overflow-hidden">
    <div className="absolute inset-0 -z-10 pointer-events-none">
      <ParticlesPremium key={themeTick} theme={theme} />
    </div>

    {menuLayout === "left" ? (
      <div
        className="
          grid
          h-full
          grid-cols-1
          grid-rows-[1fr]
          md:grid-rows-[1fr_40px]
          md:grid-cols-[60px_1fr]
          relative z-[2]
        "
      >
        <div className="hidden md:block md:row-span-2 bg-[#142d55] dark:bg-gray-900">
          <Sidebar menus={menus} loading={loading} />
        </div>

        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black z-40 md:hidden"
                onClick={closeMobileSidebar}
              />

              <motion.div
                initial={{ x: -250 }}
                animate={{ x: 0 }}
                exit={{ x: -250 }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
                className="fixed top-0 left-0 h-full w-[250px] bg-[#142d55] z-50 shadow-lg md:hidden"
              >
                <Sidebar menus={menus} loading={loading} mobile />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div
          className="
            p-1
            col-start-1
            row-start-1
            md:col-start-2
            overflow-auto
            min-h-0 min-w-0 h-full
          "
        >
          <Outlet />
        </div>

        <RightSidebar />

        <div
          className="
            hidden md:block
            col-span-full
            row-start-2
            md:col-start-2 md:col-span-1
            h-[40px]
            bg-black/20 dark:bg-white/10 backdrop-blur-sm
          "
        >
          <Footer />
        </div>
      </div>
    ) : (
      <div
        className="
          grid
          h-full
          grid-cols-1
          grid-rows-[60px_1fr_40px]
          relative z-[2]
        "
      >
        <TopMegaMenuBar menus={menus} loading={loading} />

        <div className="p-1 overflow-auto min-h-0 min-w-0 h-full">
          <Outlet />
        </div>

        <RightSidebar />

        <div className="h-[40px] bg-black/20 dark:bg-white/10 backdrop-blur-sm">
          <Footer />
        </div>
      </div>
    )}
  </div>
);

}
