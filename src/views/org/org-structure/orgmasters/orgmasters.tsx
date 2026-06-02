// erp-frontend\src\views\org\org-structure\orgmasters\orgmasters.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";
import { Layers, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import MasterSidebar from "./forms/MasterSidebar";
import MastersGrid from "./forms/MastersGrid";
import MasterForm from "./forms/MasterForm";

import { orgMasterData, type OrgMasterDef, type OrgMasterGroup, type OrgMasterItemUI } from "./orgmaster.data";

export default function OrgMastersPage() {
  const { theme } = useAppTheme();

  const [groups, setGroups] = useState<OrgMasterGroup[]>([]);
  const [masters, setMasters] = useState<OrgMasterDef[]>([]);
  const [activeKey, setActiveKey] = useState<string>("countries");

  const [rows, setRows] = useState<OrgMasterItemUI[]>([]);
  const [q, setQ] = useState<string>("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [formMode, setFormMode] = useState<"new" | "edit">("new");
  const [editing, setEditing] = useState<OrgMasterItemUI | null>(null);

  const activeDef = useMemo(() => masters.find((m) => m.key === activeKey) || null, [masters, activeKey]);

  const loadMenu = async () => {
    try {
      const { groups, masters } = await orgMasterData.getMenu();
      setGroups(groups);
      setMasters(masters);
      if (!masters.find((m) => m.key === activeKey)) setActiveKey(masters[0]?.key || "countries");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load masters menu.");
    }
  };

  const loadRows = async (key = activeKey, qq = q, st = status) => {
    try {
      const list = await orgMasterData.listItems(key, { q: qq, status: st as any });
      setRows(list);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load values.");
      setRows([]);
    }
  };

  useEffect(() => {
    loadMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadRows(activeKey, q, status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, q, status]);

  const onPickMaster = (key: string) => {
    setActiveKey(key);
    setQ("");
    setStatus("all");
    setFormOpen(false);
    setEditing(null);
  };

  const onAdd = () => {
    setFormMode("new");
    setEditing(null);
    setFormOpen(true);
  };

  const onEdit = (row: OrgMasterItemUI) => {
    setFormMode("edit");
    setEditing(row);
    setFormOpen(true);
  };

  const onSaved = async () => {
    setFormOpen(false);
    setEditing(null);
    await loadRows();
  };

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col" data-theme={theme}>
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Org Masters
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Maintain dropdown lists.
            </div>
          </div>

          <Button onClick={onAdd} className="rounded-none btn-pressable flex items-center gap-2">
            <SquarePlus className="w-4 h-4" /> Add Value
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex">
        <div className="w-[320px] border-r bg-[hsl(var(--card))] overflow-auto">
          <MasterSidebar groups={groups} masters={masters} activeKey={activeKey} onPick={onPickMaster} />
        </div>

        <div className={cn("flex-1 min-w-0 overflow-hidden flex", formOpen ? "lg:flex-row" : "flex-row")}>
          <div className={cn("flex-1 min-w-0 overflow-hidden")}>
            <MastersGrid
              masterDef={activeDef}
              rows={rows}
              q={q}
              status={status}
              onChangeQ={setQ}
              onChangeStatus={setStatus as any}
              onEdit={onEdit}
              onRefresh={() => loadRows()}
            />
          </div>

          {formOpen && (
            <div className="w-full lg:w-[520px] border-l bg-[hsl(var(--card))] overflow-auto">
              <MasterForm
                masterDef={activeDef}
                mode={formMode}
                value={editing}
                onClose={() => setFormOpen(false)}
                onSaved={onSaved}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
