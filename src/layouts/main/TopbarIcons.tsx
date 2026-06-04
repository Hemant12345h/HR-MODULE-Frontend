// src/layouts/main/TopbarIcons.tsx

import React from "react";
import {
  ClipboardList,
  Calendar,
  LogOut,
  Palette,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import { useAppTheme } from "@/hooks/useAppTheme";
import type { ThemeName } from "@/store/theme.store";

type IconKey = "tasks" | "calendar";

const badges: Record<IconKey, number> = {
  tasks: 3,
  calendar: 1,
};

const icons: { name: IconKey; Icon: any }[] = [
  { name: "tasks", Icon: ClipboardList },
  { name: "calendar", Icon: Calendar },
];