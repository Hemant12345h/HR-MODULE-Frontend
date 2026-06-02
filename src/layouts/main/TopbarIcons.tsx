// src/layouts/main/TopbarIcons.tsx

"use client";

import React from "react";
import { useNotifStore } from "@/store/notifications.store";
import {
  ClipboardList,
  Calendar,
  Bell,
  MessageCircleMore,
  LogOut,
  Palette,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import { useAppTheme } from "@/hooks/useAppTheme";
import type { ThemeName } from "@/store/theme.store";

interface TopbarIconsProps {
  onToggleRightSidebar: (n: string) => void;
  onLogout: () => void;
  buttonClass?: string;
}

type IconKey = "tasks" | "calendar" | "notifications" | "messages";

export default function TopbarIcons({
  onToggleRightSidebar,
  onLogout,
  buttonClass = "",
}: TopbarIconsProps) {
  const notifUnread = useNotifStore((s) => s.unreadCount);

  const badges: Record<IconKey, number> = {
    tasks: 3,
    calendar: 1,
    notifications: notifUnread,
    messages: 8,
  };

  const { theme: currentTheme, setTheme } = useAppTheme();

  const themes: Record<ThemeName, { id: ThemeName; name: string; color: string }> = {
    light: { id: "light", name: "Light", color: "#f3f4f6" },
    dark: { id: "dark", name: "Dark", color: "#0f172a" },
    ocean: { id: "ocean", name: "Ocean Blue", color: "#0ea5e9" },
    sunset: { id: "sunset", name: "Sunset", color: "#f97316" },
    emerald: { id: "emerald", name: "Emerald", color: "#059669" },
  };

  const icons: { name: IconKey; Icon: any }[] = [
    { name: "tasks", Icon: ClipboardList },
    { name: "calendar", Icon: Calendar },
    { name: "notifications", Icon: Bell },
    { name: "messages", Icon: MessageCircleMore },
  ];

  return (
    <div className="hidden md:flex items-center gap-2 relative">
      {icons.map(({ name, Icon }) => (
        <Button
          key={name}
          variant="ghost"
          size="icon"
          title={name}
          onClick={() => onToggleRightSidebar(name)}
          className={`topbar-btn animated-btn ${buttonClass}`}
        >
          <Icon size={22} className="topbar-icon" />

          {badges[name] > 0 && (
            <span className="badge rounded-full absolute top-1 right-1 text-[9px] w-3.5 h-3.5 flex items-center justify-center">
              {badges[name]}
            </span>
          )}
        </Button>
      ))}

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={`topbar-btn animated-btn ${buttonClass}`}
          >
            <Palette size={20} className="topbar-icon" />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-52 p-3">
          <RadioGroup
            value={currentTheme}
            onValueChange={(val: string) => setTheme(val as ThemeName)}
            className="space-y-2"
          >
            {(Object.keys(themes) as ThemeName[]).map((t) => (
              <div
                key={themes[t].id}
                className="theme-row flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md px-2 py-1 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem id={themes[t].id} value={themes[t].id} />
                  <Label className="cursor-pointer" htmlFor={themes[t].id}>
                    {themes[t].name}
                  </Label>
                </div>

                <span
                  className="w-4 h-4 rounded-full border"
                  style={{ backgroundColor: themes[t].color }}
                />
              </div>
            ))}
          </RadioGroup>
        </PopoverContent>
      </Popover>

      <Button
        variant="ghost"
        size="icon"
        onClick={onLogout}
        className={`topbar-btn animated-btn ${buttonClass}`}
      >
        <LogOut size={20} className="topbar-icon" />
      </Button>
    </div>
  );
}