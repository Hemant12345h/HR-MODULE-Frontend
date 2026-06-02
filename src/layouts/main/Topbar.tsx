// src\layouts\main\Topbar.tsx

"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu as MenuIcon,
  Search,
  MoreVertical,
  X,
  LogOut,
  ClipboardList,
  Calendar,
  Bell,
  MessageCircleMore,
  User,
  Sun,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import TopbarIcons from "./TopbarIcons";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useLayoutStore } from "@/store/layout.store";
import { useNotifStore } from "@/store/notifications.store";
import { http, apiErrMsg } from "@/api/http";

const BRAND = "#142d55";

function Topbar() {
  const navigate = useNavigate();
  const { theme, setTheme } = useAppTheme();
  const notifUnread = useNotifStore((s) => s.unreadCount);
  const chatUnread = useNotifStore((s) => s.chatUnreadCount);

  const [mobileMenu, setMobileMenu] = React.useState(false);
  const toggleMobileMenu = () => setMobileMenu((v) => !v);

  const {
    showSearch,
    mobileSidebarOpen,
    openMobileSidebar,
    closeMobileSidebar,
    toggleShowSearch,
    toggleRightSidebar,
  } = useLayoutStore();

  const handleLogout = async () => {
    try {
      await http.post("/auth/logout", {});
    } catch (e) {
      console.warn(apiErrMsg(e));
    } finally {
      setMobileMenu(false);
      navigate("/");
    }
  };

  const toggleLightDark = () =>
    theme === "light" ? setTheme("dark") : setTheme("light");

  const mobileIcons = [
    { name: "tasks", Icon: ClipboardList, badge: 3 },
    { name: "calendar", Icon: Calendar, badge: 1 },
    { name: "notifications", Icon: Bell, badge: notifUnread },
    { name: "messages", Icon: MessageCircleMore, badge: chatUnread },
  ] as const;

  return (
    <div
      className="
        h-[60px] fixed top-0 left-0 right-0 z-40
        flex items-center justify-between px-3
        text-white
      "
      style={{ backgroundColor: BRAND }}
    >
      {/* LEFT */}
      <div className="flex items-center gap-2 min-w-0">
        {/* MOBILE SIDEBAR BUTTON */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            setMobileMenu(false);
            mobileSidebarOpen ? closeMobileSidebar() : openMobileSidebar();
          }}
          className="md:hidden text-white hover:bg-white/10"
        >
          <MenuIcon size={22} />
        </Button>

        {/* LOGO/TITLE */}
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/assets/icons/SaiDami.png"
            alt="Logo"
            width={32}
            height={32}
            className="rounded"
          />
          <span className="text-sm font-semibold truncate">SaiDam HR</span>
        </div>

        {/* MOBILE SEARCH INLINE */}
        <div className="md:hidden ml-1">
          {showSearch ? (
            <div className="flex items-center gap-2 rounded-md px-2 py-1 w-[150px] bg-white/10">
              <Search className="text-white/80" size={18} />
              <input
                type="text"
                placeholder="Search..."
                className="outline-none text-sm w-full bg-transparent text-white placeholder:text-white/70"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleShowSearch}
                className="h-7 w-7 text-white hover:bg-white/10"
              >
                <X size={18} />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleShowSearch}
              className="h-9 w-9 text-white hover:bg-white/10"
            >
              <Search size={22} className="text-white/90" />
            </Button>
          )}
        </div>
      </div>

      {/* CENTER SEARCH (DESKTOP) */}
      <div className="hidden md:flex items-center gap-2 w-1/3 text-white">
        <Search className="text-white/80" size={20} />
        <Input
          placeholder="Search here..."
          className="w-full border-white/20 bg-white/10 text-white placeholder:text-white/70"
        />
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-1">
        {/* ✅ MOBILE RIGHT ICONS (like RN header) */}
        <div className="flex md:hidden items-center">
          {mobileIcons.map(({ name, Icon, badge }) => (
            <button
              key={name}
              className="relative h-9 w-9 flex items-center justify-center rounded-md hover:bg-white/10"
              onClick={() => toggleRightSidebar(name)}
            >
              <Icon size={20} className="text-white" />
              {badge > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white rounded-full text-[9px] w-3.5 h-3.5 flex items-center justify-center">
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* MOBILE MENU (extra actions) */}
        <div className="md:hidden relative">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleMobileMenu}
            className="h-9 w-9 text-white hover:bg-white/10"
          >
            <MoreVertical size={22} className="text-white" />
          </Button>

          <AnimatePresence>
            {mobileMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 top-12 w-44 rounded-md shadow-md border z-50 bg-white/95 text-slate-900"
              >
                {[
                  { name: "profile", Icon: User },
                ].map(({ name, Icon }) => (
                  <div
                    key={name}
                    onClick={() => {
                      toggleRightSidebar(name);
                      setMobileMenu(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-slate-100 cursor-pointer"
                  >
                    <Icon size={18} />
                    {name}
                  </div>
                ))}

                <div
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-slate-100 cursor-pointer"
                  onClick={() => {
                    toggleLightDark();
                    setMobileMenu(false);
                  }}
                >
                  {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
                  Dark / Light
                </div>

                <div
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-slate-100 cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogOut size={18} />
                  Logout
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* DESKTOP ICONS */}
        <div className="hidden md:flex items-center">
          <TopbarIcons
            onToggleRightSidebar={toggleRightSidebar}
            onLogout={handleLogout}
            buttonClass="topbar-btn"
          />
        </div>
      </div>
    </div>
  );
}

export default React.memo(Topbar);