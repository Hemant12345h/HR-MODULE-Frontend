"use client";

import React from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Palette } from "lucide-react";

import { useThemeStore, ThemeName } from "@/store/theme.store";

export default function ThemeSelector() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  const themes = [
    { id: "light", name: "Light", color: "#f3f4f6" },
    { id: "dark", name: "Dark", color: "#0f172a" },
    { id: "ocean", name: "Ocean Blue", color: "#0ea5e9" },
    { id: "sunset", name: "Sunset", color: "#f97316" },
    { id: "emerald", name: "Emerald", color: "#059669" },
  ];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" title="Change Theme">
          <Palette size={20} />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-52 p-3">
        <RadioGroup
          value={theme}
          onValueChange={(val) => setTheme(val as ThemeName)}
          className="space-y-2"
        >
          {themes.map((t) => (
            <div
              key={t.id}
              onClick={() => setTheme(t.id as ThemeName)}
              className="flex items-center justify-between 
                         hover:bg-gray-100 dark:hover:bg-gray-800
                         rounded-md px-2 py-1 cursor-pointer"
            >
              <label htmlFor={t.id} className="text-sm cursor-pointer">
                {t.name}
              </label>

              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border border-gray-300"
                  style={{ backgroundColor: t.color }}
                />
                <RadioGroupItem id={t.id} value={t.id} />
              </div>
            </div>
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>
  );
}
