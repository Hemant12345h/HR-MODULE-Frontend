// src/views/org/superadmin/roleauth/SuperAdminAuthorise.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";
import SimpleTabs from "@/compos/other/SimpleTabs";
import { apiErrMsg } from "@/api/http";

import {
  fetchRoleOptions,
  saveSuperAdminPermissions,
  type RoleOption,
  type TenantRow,
  type SavePayload,
} from "./roleauth.api";

export const formMeta = {
  title: "SuperAdmin Authorisation",
  subtitle: "Filtered by user active modules (auth.user_modules.active=true).",
};

/* ================= helpers ================= */

type ActionDef = { label: string; key: string };

function uniqByKey(xs: ActionDef[]) {
  const out: ActionDef[] = [];
  const seen = new Set<string>();
  for (const x of xs) {
    const k = String(x?.key || "").trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push({ label: String(x.label || "").trim(), key: k });
  }
  return out;
}

function toActionKey(label: string): string {
  return String(label || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function parseActions(s: string): ActionDef[] {
  const parts = String(s || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

  return uniqByKey(parts.map((label) => ({ label, key: toActionKey(label) })));
}

function normalizeActionArray(arr?: string[]) {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const x of arr || []) {
    const k = String(x || "").trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}

function setIndeterminate(el: HTMLInputElement | null, v: boolean) {
  if (el) el.indeterminate = v;
}

/* ================= component ================= */

export default function SuperAdminAuthorise({
  row,
  onBack,
}: {
  row: TenantRow | null;
  onBack: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [opts, setOpts] = useState<RoleOption[]>([]);
  const [allowedModules, setAllowedModules] = useState<string[]>([]);
  const [saExists, setSaExists] = useState(false);

  const [selectedAction, setSelectedAction] = useState<Record<string, Record<string, boolean>>>({});

  const actsOf = (o: RoleOption) => parseActions(o.actions);
  const actKeysOf = (o: RoleOption) => actsOf(o).map((a) => a.key);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        if (!row?.tenant_id || !row?.user_id) {
          setOpts([]);
          setAllowedModules([]);
          setSaExists(false);
          setSelectedAction({});
          return;
        }

        setLoading(true);
        const data = await fetchRoleOptions(row.tenant_id, row.user_id);
        if (!alive) return;

        setAllowedModules(Array.isArray(data.allowed_modules) ? data.allowed_modules : []);
        setSaExists(!!data.superadmin_exists);

        const list = Array.isArray(data.options) ? data.options : [];
        setOpts(list);

        const next: Record<string, Record<string, boolean>> = {};
        for (const o of list) {
          const picked: Record<string, boolean> = {};
          for (const k of normalizeActionArray(o.selected_actions)) picked[k] = true;
          next[o.uuid] = picked;
        }
        setSelectedAction(next);
      } catch (e: any) {
        if (!alive) return;
        setOpts([]);
        setAllowedModules([]);
        setSaExists(false);
        setSelectedAction({});
        toast.error(apiErrMsg(e));
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [row?.tenant_id, row?.user_id]);

  const isOptionAll = (o: RoleOption) => {
    const keys = actKeysOf(o);
    if (!keys.length) return false;
    const picked = selectedAction[o.uuid] || {};
    return keys.every((k) => !!picked[k]);
  };

  const isOptionNone = (o: RoleOption) => {
    const keys = actKeysOf(o);
    const picked = selectedAction[o.uuid] || {};
    return keys.every((k) => !picked[k]);
  };

  const isOptionIndet = (o: RoleOption) => !isOptionNone(o) && !isOptionAll(o);

  const toggleAction = (optionUUID: string, actionKey: string) => {
    const k = String(actionKey || "").trim().toLowerCase();
    if (!k) return;

    setSelectedAction((prev) => {
      const cur = { ...(prev[optionUUID] || {}) };
      cur[k] = !cur[k];
      return { ...prev, [optionUUID]: cur };
    });
  };

  const setOptionAll = (o: RoleOption, on: boolean) => {
    const keys = actKeysOf(o);
    setSelectedAction((prev) => {
      const cur = { ...(prev[o.uuid] || {}) };
      for (const k of keys) cur[k] = on;
      return { ...prev, [o.uuid]: cur };
    });
  };

  const toggleAllForOptions = (list: RoleOption[]) => {
    if (!list.length) return;
    const allNow = list.every(isOptionAll);
    const nextOn = !allNow;

    setSelectedAction((prev) => {
      const n: Record<string, Record<string, boolean>> = { ...prev };
      for (const o of list) {
        const keys = actKeysOf(o);
        const cur = { ...(n[o.uuid] || {}) };
        for (const k of keys) cur[k] = nextOn;
        n[o.uuid] = cur;
      }
      return n;
    });
  };

  const buildPayload = (): SavePayload | null => {
    if (!row?.tenant_id || !row?.user_id) return null;

    const permissions: SavePayload["permissions"] = [];
    for (const o of opts) {
      const picked = selectedAction[o.uuid] || {};
      const keys = actKeysOf(o);
      const selected = keys.filter((k) => !!picked[k]);
      if (selected.length) permissions.push({ option_uuid: o.uuid, actions: selected });
    }
    return { permissions };
  };

  const onUpdate = async () => {
    if (!row?.tenant_id || !row?.user_id) return toast.error("Tenant not selected.");

    const payload = buildPayload();
    if (!payload) return toast.error("Invalid payload.");

    try {
      setSaving(true);
      const out = await saveSuperAdminPermissions(row.tenant_id, row.user_id, payload);
      toast.success(out?.created ? "SuperAdmin created & permissions saved." : "Permissions updated.");
      onBack();
    } catch (e: any) {
      toast.error(apiErrMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const modules = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const x of opts) {
      const m = String(x.module_name || "").trim();
      if (!m || seen.has(m)) continue;
      seen.add(m);
      out.push(m);
    }
    return out;
  }, [opts]);

  const [moduleIdx, setModuleIdx] = useState(0);

  useEffect(() => {
    if (!modules.length) return;
    setModuleIdx((i) => Math.min(i, modules.length - 1));
  }, [modules.length]);

  const moduleChkRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const menuChkRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const groupChkRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const optChkRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const moduleState = (m: string) => {
    const list = opts.filter((x) => x.module_name === m);
    if (!list.length) return { all: false, none: true, indet: false };
    const all = list.every(isOptionAll);
    const none = list.every(isOptionNone);
    return { all, none, indet: !none && !all };
  };

  const menuState = (m: string, mm: string) => {
    const list = opts.filter((x) => x.module_name === m && x.mainmenu === mm);
    if (!list.length) return { all: false, none: true, indet: false };
    const all = list.every(isOptionAll);
    const none = list.every(isOptionNone);
    return { all, none, indet: !none && !all };
  };

  const moduleTabs = useMemo(() => {
    return modules.map((m) => {
      const moduleList = opts.filter((x) => x.module_name === m);
      const st = moduleState(m);
      const menus = Array.from(new Set(moduleList.map((x) => String(x.mainmenu || "").trim()).filter(Boolean)));

      return {
        key: `mod_${m}`,
        showDot: false,
        title: m,
        titleNode: (
          <span className="flex items-center gap-2">
            <input
              ref={(el) => void (moduleChkRefs.current[m] = el)}
              type="checkbox"
              checked={st.all}
              onClick={(e) => e.stopPropagation()}
              onChange={() => toggleAllForOptions(moduleList)}
              className="h-4 w-4"
            />
            <span className="truncate">{m}</span>
          </span>
        ),
        content: (
          <ModuleContent
            moduleName={m}
            moduleList={moduleList}
            menus={menus}
            menuState={menuState}
            menuChkRefs={menuChkRefs}
            groupChkRefs={groupChkRefs}
            optChkRefs={optChkRefs}
            selectedAction={selectedAction}
            setIndeterminate={setIndeterminate}
            isOptionAll={isOptionAll}
            isOptionNone={isOptionNone}
            isOptionIndet={isOptionIndet}
            actsOf={actsOf}
            toggleAction={toggleAction}
            setOptionAll={setOptionAll}
            toggleAllForOptions={toggleAllForOptions}
          />
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modules, opts, selectedAction, loading]);

  useEffect(() => {
    for (const m of modules) {
      const st = moduleState(m);
      setIndeterminate(moduleChkRefs.current[m] || null, st.indet);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAction, modules]);

  const titleLine = row
    ? `Tenant: ${row.tenant_id}${row.org_name ? ` • ${row.org_name}` : ""}`
    : "Tenant: —";

  const subtitle = `SuperAdmin: ${
    saExists ? "exists" : "missing (will auto-create on save)"
  } • Allowed modules: ${allowedModules.length ? allowedModules.join(", ") : "—"}`;

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {/* HEADER (tenant title/subtitle + back/update) */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{titleLine}</div>
            <div className="text-[11px] text-muted-foreground truncate">{subtitle}</div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" className="rounded-none h-8" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            <Button className="rounded-none h-8" onClick={onUpdate} disabled={saving || loading || !row?.tenant_id}>
              {saving ? "Updating…" : "Update"}
            </Button>
          </div>
        </div>
      </div>

      {/* BODY (no p-3 in bottom part) */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <SimpleTabs
          variant="vertical"
          activeIndex={moduleIdx}
          onTabChange={(idx) => setModuleIdx(idx)}
          tabs={moduleTabs as any}
        />
      </div>
    </div>
  );
}

/* ================= nested content ================= */

function ModuleContent(props: {
  moduleName: string;
  moduleList: RoleOption[];
  menus: string[];

  menuState: (m: string, mm: string) => { all: boolean; none: boolean; indet: boolean };
  menuChkRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  groupChkRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  optChkRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;

  selectedAction: Record<string, Record<string, boolean>>;
  setIndeterminate: (el: HTMLInputElement | null, v: boolean) => void;

  isOptionAll: (o: RoleOption) => boolean;
  isOptionNone: (o: RoleOption) => boolean;
  isOptionIndet: (o: RoleOption) => boolean;

  actsOf: (o: RoleOption) => ActionDef[];

  toggleAction: (uuid: string, actionKey: string) => void;
  setOptionAll: (o: RoleOption, on: boolean) => void;
  toggleAllForOptions: (list: RoleOption[]) => void;
}) {
  const {
    moduleName,
    moduleList,
    menus,
    menuState,
    menuChkRefs,
    groupChkRefs,
    optChkRefs,
    selectedAction,
    setIndeterminate,
    isOptionAll,
    isOptionNone,
    isOptionIndet,
    actsOf,
    toggleAction,
    setOptionAll,
    toggleAllForOptions,
  } = props;

  const [menuIdx, setMenuIdx] = useState(0);

  useEffect(() => {
    if (!menus.length) return;
    setMenuIdx((i) => Math.min(i, menus.length - 1));
  }, [menus.length]);

  const activeMenu = menus[menuIdx] || "";
  const viewOpts = useMemo(() => moduleList.filter((x) => x.mainmenu === activeMenu), [moduleList, activeMenu]);

  const groups = useMemo(() => {
    const m = new Map<string, RoleOption[]>();
    for (const it of viewOpts) {
      const k = String(it.menu_group || "Other").trim() || "Other";
      const list = m.get(k) || [];
      list.push(it);
      m.set(k, list);
    }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [viewOpts]);

  useEffect(() => {
    for (const mm of menus) {
      const key = `${moduleName}__${mm}`;
      const st = menuState(moduleName, mm);
      setIndeterminate(menuChkRefs.current[key] || null, st.indet);
    }

    for (const [grp, list] of groups) {
      const all = list.length > 0 && list.every(isOptionAll);
      const none = list.length === 0 || list.every(isOptionNone);
      setIndeterminate(groupChkRefs.current[`${moduleName}__${activeMenu}__${grp}`] || null, !none && !all);
    }

    for (const o of viewOpts) {
      setIndeterminate(optChkRefs.current[o.uuid] || null, isOptionIndet(o));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAction, menus, moduleName, activeMenu, groups, viewOpts]);

  const menuTabs = useMemo(() => {
    return menus.map((mm) => {
      const list = moduleList.filter((x) => x.mainmenu === mm);
      const st = menuState(moduleName, mm);
      const key = `${moduleName}__${mm}`;

      return {
        key: `mm_${key}`,
        showDot: false,
        title: mm,
        titleNode: (
          <span className="flex items-center gap-2">
            <input
              ref={(el) => void (menuChkRefs.current[key] = el)}
              type="checkbox"
              checked={st.all}
              onClick={(e) => e.stopPropagation()}
              onChange={() => toggleAllForOptions(list)}
              className="h-4 w-4"
            />
            <span className="truncate">{mm}</span>
          </span>
        ),
        content: <div />,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menus, moduleList, selectedAction]);

  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-2">
      <div className="h-[64px] border border-border rounded-none">
        <SimpleTabs
          variant="horizontal"
          distributeTab
          contentClass="p-0"
          activeIndex={menuIdx}
          onTabChange={setMenuIdx}
          tabs={menuTabs as any}
        />
      </div>

      <div className="flex-1 min-h-0 border border-border rounded-none overflow-auto">
        {!activeMenu ? (
          <div className="px-2 py-2 text-[12px] text-muted-foreground">Select menu.</div>
        ) : !viewOpts.length ? (
          <div className="px-2 py-2 text-[12px] text-muted-foreground">No options found.</div>
        ) : (
          <div className="space-y-4">
            {groups.map(([grp, list]) => {
              const grpKey = `${moduleName}__${activeMenu}__${grp}`;
              const allGrp = list.length > 0 && list.every(isOptionAll);

              return (
                <div key={grp} className="border border-border rounded-none">
                  <div className="px-2 py-2 border-b flex items-center justify-between">
                    <label className="flex items-center gap-2 text-[12px] font-semibold cursor-pointer">
                      <input
                        ref={(el) => void (groupChkRefs.current[grpKey] = el)}
                        type="checkbox"
                        checked={allGrp}
                        onChange={() => toggleAllForOptions(list)}
                        className="h-4 w-4"
                      />
                      <span>{grp}</span>
                    </label>

                    <div className="text-[11px] text-muted-foreground">
                      {list.length} item{list.length === 1 ? "" : "s"}
                    </div>
                  </div>

                  <div className="px-2 py-2 space-y-2">
                    {list.map((o) => {
                      const acts = actsOf(o);
                      const picked = selectedAction[o.uuid] || {};
                      const allOpt = isOptionAll(o);

                      return (
                        <div key={o.uuid} className="border border-border rounded-none px-2 py-2">
                          <label className="flex items-center gap-2 text-[12px] font-semibold cursor-pointer">
                            <input
                              ref={(el) => void (optChkRefs.current[o.uuid] = el)}
                              type="checkbox"
                              checked={allOpt}
                              onChange={() => setOptionAll(o, !allOpt)}
                              className="h-4 w-4"
                            />
                            <span>{o.submenulabel}</span>
                          </label>

                          <div className="mt-2 flex flex-wrap gap-4">
                            {acts.length ? (
                              acts.map((a) => (
                                <label key={a.key} className="flex items-center gap-2 text-[12px] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="h-4 w-4"
                                    checked={!!picked[a.key]}
                                    onChange={() => toggleAction(o.uuid, a.key)}
                                  />
                                  <span>{a.label}</span>
                                </label>
                              ))
                            ) : (
                              <div className="text-[12px] text-muted-foreground">No actions.</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

(SuperAdminAuthorise as any).formMeta = formMeta;