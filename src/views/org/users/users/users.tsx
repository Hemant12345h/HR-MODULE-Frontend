// src\views\org\users\users\users.tsx

"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Users, SquarePlus, Activity, IdCard } from "lucide-react";
import { toast } from "react-toastify";

import UsersGrid from "./forms/UsersGrid";
import UserForm from "./forms/UserForm";
import UserActivityLogs from "./forms/UserActivityLogs";
import UserDetailsForm from "./forms/UserDetailsForm"; // ✅ NEW

import type { UserView } from "./users.types";

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const buttons = [
  { key: "list", label: "Users", icon: Users },
  { key: "new", label: "Add User", icon: SquarePlus },
  { key: "details", label: "User Details", icon: IdCard }, // ✅ NEW
  { key: "logs", label: "Activity Logs", icon: Activity },
];

const formMap: Record<string, FormComp | null> = {
  list: null,
  new: UserForm as FormComp,
  details: UserDetailsForm as FormComp, // ✅ NEW
  logs: UserActivityLogs as FormComp,
};

export default function UsersPage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("list");
  const [pageTitle, setPageTitle] = useState<string>("User Directory");
  const [pageSubtitle, setPageSubtitle] = useState<string>("Create, manage users, and view change logs.");

  const [selected, setSelected] = useState<UserView | null>(null);
  const [formCtx, setFormCtx] = useState<{ action: "new" | "edit"; row: UserView | null }>({
    action: "new",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle("User Directory");
      setPageSubtitle("Create, manage users, and view change logs.");
      return;
    }
    const meta = (form as FormComp).formMeta;
    if (!meta) return;
    setPageTitle(meta.title || "Users");
    setPageSubtitle(meta.subtitle || "");
  };

  const goList = () => {
    setActiveKey("list");
    setPageTitle("User Directory");
    setPageSubtitle("Create, manage users, and view change logs.");
  };

  const handleButton = (key: string) => {
    if (key === "list") return goList();

    if (key === "new") {
      setActiveKey("new");
      setFormCtx({ action: "new", row: null });
      applyFormMeta("new");
      return;
    }

    if (key === "details") {
      const uid = selected?.uid || "";
      if (!uid) {
        toast.error("Select a user first.");
        return;
      }
      setActiveKey("details");
      applyFormMeta("details");
      return;
    }

    setActiveKey(key);
    applyFormMeta(key);
  };

  const onRowAction = (action: string, row: UserView) => {
    setSelected(row);

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }

    if (action === "details") {
      setActiveKey("details");
      applyFormMeta("details");
      return;
    }

    if (action === "logs") {
      setActiveKey("logs");
      applyFormMeta("logs");
      return;
    }
  };

  const logsUid = useMemo(() => selected?.uid || "", [selected?.uid]);

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[40px] md:py-0")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-[11px] md:text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div className="flex flex-wrap gap-4">
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(k) => handleButton(k)} />
          </div>
        </div>
      </div>

      <div className="flex-1 minh-0 overflow-auto">
        {activeKey === "list" && (
          <UsersGrid
            selectedRow={selected}
            onRowAction={onRowAction}
            onAddUser={() => handleButton("new")}
            onOpenLogs={(uid) => {
              if (uid) setSelected((p) => (p && p.uid === uid ? p : ({ uid } as any)));
              setActiveKey("logs");
              applyFormMeta("logs");
            }}
          />
        )}

        {activeKey === "new" && (
          <UserForm action={formCtx.action} row={formCtx.row} onClose={goList} />
        )}

        {activeKey === "details" && selected?.uid ? (
          <UserDetailsForm user={selected} onClose={goList} onSaved={() => {}} />
        ) : null}

        {activeKey === "logs" && (
          <UserActivityLogs uid={logsUid} onPickUser={() => setActiveKey("list")} />
        )}
      </div>
    </div>
  );
}
