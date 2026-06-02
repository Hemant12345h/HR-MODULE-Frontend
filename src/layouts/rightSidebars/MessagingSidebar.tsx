// src/layouts/rightSidebars/MessagingSidebar.tsx
"use client";
import React from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import ChatShell from "@/chat/components/ChatShell";

export default function MessagingSidebar({ onClose }: { onClose: () => void }) {
  const { theme } = useAppTheme();

  return (
    <div
      data-theme={theme}
      className="
        fixed right-0 top-0 h-screen w-full sm:w-[420px]
        shadow-xl z-[9999]
        bg-[hsl(var(--background))] text-[hsl(var(--foreground))]
        border-l border-[hsl(var(--border))] transition-colors duration-300
        rounded-none
      "
    >
      <ChatShell onCloseApp={onClose} />
    </div>
  );
}
