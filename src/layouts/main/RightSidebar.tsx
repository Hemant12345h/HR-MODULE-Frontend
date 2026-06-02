// src\layouts\main\RightSidebar.tsx

"use client";
import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useLayoutStore } from "@/store/layout.store";

// 🔸 Import sidebar panels
import TasksSidebar from "../tasks/TasksSidebar";
import CalendarSidebar from "../rightSidebars/CalendarSidebar";
import NotificationSidebar from "../rightSidebars/NotificationBar";
import MessagingSidebar from "../rightSidebars/MessagingSidebar";
import Capa from "../capa/Capa";

function RightSidebar() {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { theme } = useAppTheme();

  // Zustand state
  const { rightSidebar, toggleRightSidebar } = useLayoutStore();

  const onClose = () => {
    if (rightSidebar) {
      toggleRightSidebar(rightSidebar);
    }
  };

  useEffect(() => {
    if (!rightSidebar) return;

    const handleClickOutside = (event: MouseEvent) => {
      const t = event.target as HTMLElement | null;
      if (!t) return;

      if (rightSidebar === "notifications") {
        if (t.closest('[data-rightsidebar-ignore="notifications"]')) return;
        if (t.closest("[data-radix-popper-content-wrapper]")) return;
      }

      if (sidebarRef.current && !sidebarRef.current.contains(t)) onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [rightSidebar]); // reattach when opened/closed

  if (!rightSidebar) return null;

  const renderContent = () => {
    switch (rightSidebar) {
      case "capa":
        return <Capa />;
      case "tasks":
        return <TasksSidebar />;
      case "calendar":
        return <CalendarSidebar />;
      case "notifications":
        return <NotificationSidebar onClose={onClose} />;
      case "messages":
        return <MessagingSidebar onClose={onClose} />;
      default:
        return (
          <p className="text-sm text-[hsl(var(--muted-foreground))] px-4 py-2">
            No content found for "{rightSidebar}"
          </p>
        );
    }
  };

  return (
    <motion.div
      ref={sidebarRef}
      data-theme={theme}
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 15 }}
      className="
        fixed top-0 right-0 w-[420px] h-full z-[9999] overflow-y-auto
        bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
        border-l border-[hsl(var(--border))] shadow-xl
        transition-colors duration-300
      "
    >
      {/* HEADER */}
      <div
        className="
          flex items-center justify-between mb-4 border-b
          bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]
          border-[hsl(var(--border))] pb-2
        "
      >
        <h2 className="text-lg pl-4 pt-2 font-semibold capitalize">
          {rightSidebar}
        </h2>

        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="
            mt-1 -mb-1 hover:bg-[hsl(var(--muted))]
            text-[hsl(var(--primary-foreground))]
          "
        >
          <X size={20} />
        </Button>
      </div>

      {/* CONTENT */}
      <div className="space-y-3 p-2">{renderContent()}</div>
    </motion.div>
  );
}

export default React.memo(RightSidebar);
