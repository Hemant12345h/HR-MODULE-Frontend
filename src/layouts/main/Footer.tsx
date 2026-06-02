// src/layouts/main/Footer.tsx
"use client";

import { useState } from "react";
import { useNotifStore } from "@/store/notifications.store";
import {
  ClipboardList,
  ShieldCheck,
  Calendar,
  Bell,
  MessageCircleMore,
  LogOut,
  Palette,
  Info,
} from "lucide-react";

import AppLogo from "@/brand/AppLogo";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import { useAppTheme } from "@/hooks/useAppTheme";
import type { ThemeName } from "@/store/theme.store";
import { useMenuStore } from "@/store/menu.store";
import { useLayoutStore } from "@/store/layout.store";
import { http } from "@/api/http";
import AboutDialog from "./AboutDialog";
import MenuSearchPopover from "./MenuSearchPopover";

type IconKey = "capa" | "tasks" | "calendar" | "notifications" | "messages";

export default function Footer() {
  const { workingModule } = useMenuStore();
  const { toggleRightSidebar } = useLayoutStore();
  const notifUnread = useNotifStore((s) => s.unreadCount);
  const chatUnread = useNotifStore((s) => s.chatUnreadCount);

  const { theme: currentTheme, setTheme } = useAppTheme();
  const isLight = currentTheme === "light";
  const textColor = isLight ? "text-[hsl(var(--foreground))]" : "text-white";

  const [loggingOut, setLoggingOut] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const themes: Record<
    ThemeName,
    { id: ThemeName; name: string; color: string }
  > = {
    light: { id: "light", name: "Light", color: "#f3f4f6" },
    dark: { id: "dark", name: "Dark", color: "#0f172a" },
    ocean: { id: "ocean", name: "Ocean Blue", color: "#0ea5e9" },
    sunset: { id: "sunset", name: "Sunset", color: "#f97316" },
    emerald: { id: "emerald", name: "Emerald", color: "#059669" },
  };

  const badges: Record<IconKey, number> = {
    capa: 0,
    tasks: 3,
    calendar: 1,
    notifications: notifUnread,
    messages: chatUnread,
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await http.post("/auth/logout");
    } catch {
    } finally {
      localStorage.removeItem("user");
      sessionStorage.clear();
      window.location.replace("/");
    }
  };

  const icons: { name: IconKey; Icon: any }[] = [
    { name: "capa", Icon: ShieldCheck },
    // { name: "tasks", Icon: ClipboardList },
    // { name: "calendar", Icon: Calendar },
    { name: "notifications", Icon: Bell },
    { name: "messages", Icon: MessageCircleMore },
  ];

  return (
    <TooltipProvider delayDuration={100}>
      <>
        <div
          className={`
            hidden md:flex
            h-full w-full items-center px-3 text-xs
            sidebar-glass
            gap-3
            border-t border-[hsl(var(--border))]
            ${textColor}
          `}
        >
          <AppLogo size={40} />

          <div className="flex items-center gap-2">
            <MenuSearchPopover />

            <span
              className="
                px-3 py-1
                rounded-full
                text-[11px] font-normal
                bg-[#d1fae5]
                text-[#065f46]
                shadow-sm
              "
            >
              {workingModule}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-4">
            {icons.map(({ name, Icon }) => (
              <Tooltip key={name}>
                <TooltipTrigger asChild>
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleRightSidebar(name)}
                      className={`h-7 w-7 ${textColor}`}
                    >
                      <Icon size={18} className={textColor} />
                      {badges[name] > 0 && (
                        <span
                          className="
                            absolute top-0 -right-1 bg-red-500 text-white rounded-full
                            text-[9px] w-3.5 h-3.5 flex items-center justify-center
                          "
                        >
                          {badges[name]}
                        </span>
                      )}
                    </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs capitalize">
                  {name}
                </TooltipContent>
              </Tooltip>
            ))}

            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-7 w-7 ${textColor}`}
                      >
                        <Palette size={18} className={textColor} />
                      </Button>
                    </PopoverTrigger>

                    <PopoverContent className="w-52 p-3">
                      <RadioGroup
                        value={currentTheme}
                        onValueChange={(v) => setTheme(v as ThemeName)}
                        className="space-y-2"
                      >
                        {(Object.keys(themes) as ThemeName[]).map((t) => (
                          <div
                            key={t}
                            className="
                              flex items-center justify-between
                              hover:bg-gray-100 dark:hover:bg-gray-800
                              rounded-md px-2 py-1 cursor-pointer
                            "
                          >
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                id={themes[t].id}
                                value={themes[t].id}
                              />
                              <Label htmlFor={themes[t].id}>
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
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                Themes
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setAboutOpen(true)}
                  className={`h-7 w-7 ${textColor}`}
                >
                  <Info size={18} className={textColor} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                About
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className={`h-7 w-7 ${textColor}`}
                >
                  <LogOut size={18} className={textColor} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                Logout
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <AboutDialog open={aboutOpen} onOpenChange={setAboutOpen} />
      </>
    </TooltipProvider>
  );
}
