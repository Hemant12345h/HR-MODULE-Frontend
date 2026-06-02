"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { KeyRound } from "lucide-react";

import ChangePasswordSecurityPage from "./securityPages/ChangePasswordSecurityPage";

type SecurityPageComponent = React.FC<any>;

const pagesByKey: Record<string, SecurityPageComponent> = {
  changePassword: ChangePasswordSecurityPage,
};

const buttons = [
  {
    key: "changePassword",
    label: "Change Password",
    icon: KeyRound,
  },
];

export default function SecuritySettingsForm() {
  const [activeKey, setActiveKey] = useState<string>("changePassword");

  const ActivePage = useMemo<SecurityPageComponent>(() => {
    return pagesByKey[activeKey] || ChangePasswordSecurityPage;
  }, [activeKey]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-3 md:px-4">
        <h2 className="text-sm font-semibold">Security Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage account security preferences and actions.
        </p>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[180px_1fr]">
        <div className="border-r min-h-0 bg-[hsl(var(--background))]">
          <div className="p-2 flex flex-col gap-1.5">
            {buttons.map((btn) => {
              const Icon = btn.icon;
              const isActive = btn.key === activeKey;

              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setActiveKey(btn.key)}
                  className={cn(
                    "w-full text-left px-2.5 py-2 border rounded-md transition-colors",
                    "flex items-center gap-2",
                    "text-[11px] md:text-xs",
                    isActive
                      ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border-[hsl(var(--primary))]/40"
                      : "bg-[hsl(var(--background))] hover:bg-[hsl(var(--foreground))/0.04] border-[hsl(var(--border))]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-medium">{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 overflow-hidden">
          <ActivePage />
        </div>
      </div>
    </div>
  );
}