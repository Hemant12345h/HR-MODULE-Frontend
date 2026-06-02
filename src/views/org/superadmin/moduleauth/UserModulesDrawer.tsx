"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import SmartDrawer from "@/compos/other/SmartDrawer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { fetchUserModulesForm, saveUserModules } from "./moduleauth.api";
import type { ModulePickItem, UserModulesFormData } from "./moduleauth.types";

function RequestedBadge() {
  return (
    <span className="px-2 py-0.5 text-[11px] border border-emerald-600/40 text-emerald-700 bg-emerald-500/10 rounded-none">
      Requested
    </span>
  );
}

function uniq(keys: string[]) {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const k of keys || []) {
    const x = String(k || "").trim();
    if (!x || seen.has(x)) continue;
    seen.add(x);
    out.push(x);
  }
  return out;
}

export default function UserModulesDrawer({
  open,
  onOpenChange,
  uid,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  uid: string | null; // user uid
  onSaved?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [data, setData] = useState<UserModulesFormData | null>(null);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (!open || !uid) return;

    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const d = await fetchUserModulesForm(uid);
        if (!alive) return;

        setData(d);

        const next: Record<string, boolean> = {};
        for (const m of d?.modules || []) next[m.module_key] = !!m.checked;
        setPicked(next);
        setRemarks("");
      } catch (e: any) {
        if (!alive) return;
        setData(null);
        setPicked({});
        toast.error(e?.message || "Failed to load user modules.");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [open, uid]);

  const modules = useMemo(() => {
    const list = (data?.modules || []).slice();
    list.sort(
      (a, b) =>
        (Number(a.seq) || 0) - (Number(b.seq) || 0) ||
        String(a.label || "").localeCompare(String(b.label || ""))
    );
    return list;
  }, [data]);

  const selectedKeys = useMemo(
    () => uniq(modules.filter((m) => picked[m.module_key]).map((m) => m.module_key)),
    [modules, picked]
  );

  const allOn = modules.length > 0 && modules.every((m) => !!picked[m.module_key]);

  const toggleAll = (on: boolean) => {
    const next: Record<string, boolean> = {};
    for (const m of modules) next[m.module_key] = on;
    setPicked(next);
  };

  const toggleOne = (m: ModulePickItem) => {
    setPicked((prev) => ({ ...prev, [m.module_key]: !prev[m.module_key] }));
  };

  const save = async () => {
    const userUid = uid;
    if (!userUid) return;

    try {
      setSaving(true);
      await saveUserModules(userUid, {
        module_keys: selectedKeys,
        remarks: remarks.trim() || undefined,
      });
      toast.success("Modules updated.");
      onOpenChange(false);
      onSaved?.();
    } catch (e: any) {
      toast.error(e?.message || "Failed to update modules.");
    } finally {
      setSaving(false);
    }
  };

  const u = data?.user;

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Approve / Manage Modules"
      subtitle={u ? `${u.name || "—"} • ${u.email || ""} • ${u.tenant_id}` : "—"}
      width={860}
      bodyScroll={false} // keep this (from previous change)
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          <div className="text-[11px] text-muted-foreground">
            Selected: <span className="font-semibold">{selectedKeys.length}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-none btn-pressable" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button className="rounded-none btn-pressable" onClick={save} disabled={saving || loading}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      }
    >
      <div className="h-full min-h-0 flex flex-col">
        <Card className="rounded-none border p-3 shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[12px]">
            <div>
              <div className="text-muted-foreground">User</div>
              <div className="font-semibold">{u?.name || "—"}</div>
              <div className="text-muted-foreground">{u?.email || ""}</div>
              {u?.uid ? <div className="text-muted-foreground">{u.uid}</div> : null}
            </div>
            <div>
              <div className="text-muted-foreground">Contact</div>
              <div className="font-semibold">{u?.phone || "—"}</div>
              <div className="text-muted-foreground">{u?.address || "—"}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Org</div>
              <div className="font-semibold">{u?.org_name || u?.tenant_id || "—"}</div>
              <div className="text-muted-foreground">{u?.org_email || ""}</div>
            </div>
          </div>

          <div className="mt-3 flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" className="rounded-none h-8" onClick={() => toggleAll(!allOn)} disabled={loading || saving || !modules.length}>
                {allOn ? "Unselect All" : "Select All"}
              </Button>
              <Button variant="outline" className="rounded-none h-8" onClick={() => toggleAll(false)} disabled={loading || saving || !modules.length}>
                Clear
              </Button>
            </div>

            <div className="flex items-center gap-2 w-full md:w-[420px]">
              <div className="text-[11px] text-muted-foreground shrink-0">Remarks</div>
              <input
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="h-8 w-full border rounded-none px-2 text-[12px] bg-[hsl(var(--background))]"
                placeholder="Optional (audit/log)…"
                disabled={saving}
              />
            </div>
          </div>
        </Card>

        {/* ✅ KEY FIX: make this card a flex column so inner flex-1 can scroll */}
        <Card className="rounded-none border p-0 flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="px-3 py-2 border-b flex items-center justify-between shrink-0">
            <div className="text-[12px] font-semibold">Modules</div>
            <div className="text-[11px] text-muted-foreground">{loading ? "Loading…" : `${modules.length} modules`}</div>
          </div>

          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full text-[12px]">
              <thead className="sticky top-0 bg-[hsl(var(--background))] z-10">
                <tr className="border-b">
                  <th className="text-left font-semibold px-3 py-2 w-[70px]">S.No</th>
                  <th className="text-left font-semibold px-3 py-2">Module</th>
                  <th className="text-left font-semibold px-3 py-2 w-[160px]">Status</th>
                  <th className="text-left font-semibold px-3 py-2 w-[120px]">Allow</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((m, idx) => {
                  const on = !!picked[m.module_key];
                  return (
                    <tr key={m.module_key} className="border-b hover:bg-[hsl(var(--accent))]/10">
                      <td className="px-3 py-2">{idx + 1}</td>
                      <td className="px-3 py-2">
                        <div className="font-semibold">{m.label || m.module_key}</div>
                        {m.description ? <div className="text-[11px] text-muted-foreground mt-1">{m.description}</div> : null}
                      </td>
                      <td className="px-3 py-2">{m.requested ? <RequestedBadge /> : <span className="text-[11px] text-muted-foreground">—</span>}</td>
                      <td className="px-3 py-2">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input type="checkbox" className="h-4 w-4" checked={on} onChange={() => toggleOne(m)} disabled={loading || saving} />
                          <span className="text-[12px]">{on ? "Enabled" : "Disabled"}</span>
                        </label>
                      </td>
                    </tr>
                  );
                })}

                {!loading && !modules.length ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-8 text-center text-[12px] text-muted-foreground">
                      No modules found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </SmartDrawer>
  );
}