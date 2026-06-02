"use client";

import React, { useMemo, useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, ShieldCheck, Bell } from "lucide-react";

import GeneralSettingsForm from "./forms/GeneralSettingsForm";
import NotificationsSettingsForm from "./forms/NotificationsSettingsForm";
import SecuritySettingsForm from "./forms/SecuritySettingsForm";

type SettingsFormComponent = React.FC<any>;

const formsByKey: Record<string, SettingsFormComponent> = {
  general: GeneralSettingsForm,
  security: SecuritySettingsForm,
  notifications: NotificationsSettingsForm,
};

const buttons = [
  { key: "general", label: "General", icon: SlidersHorizontal },
  { key: "security", label: "Security", icon: ShieldCheck },
  { key: "notifications", label: "Notifications", icon: Bell },
];

export default function Settings() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("general");

  const ActiveForm = useMemo<SettingsFormComponent>(() => {
    return formsByKey[activeKey] || GeneralSettingsForm;
  }, [activeKey]);

  return (
    <div
      className="w-full h-full border bg-[hsl(var(--background))] overflow-hidden"
      data-theme={theme}
    >
      <div className="w-full h-full grid grid-cols-1 md:grid-cols-[220px_1fr]">
        <div className="border-r bg-[hsl(var(--background))] min-h-0">
          <div className="border-b px-3 py-3">
            <h1 className="text-sm font-semibold">Settings</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage preferences.
            </p>
          </div>

          <div className="p-2 flex flex-col gap-2">
            {buttons.map((btn) => {
              const Icon = btn.icon;
              const isActive = btn.key === activeKey;

              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setActiveKey(btn.key)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md border transition-colors",
                    "flex items-center gap-2",
                    isActive
                      ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border-[hsl(var(--primary))]/40"
                      : "bg-[hsl(var(--background))] hover:bg-[hsl(var(--foreground))/0.04] border-[hsl(var(--border))]"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-sm font-medium">{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeKey}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="w-full h-full"
              >
                <ActiveForm />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}