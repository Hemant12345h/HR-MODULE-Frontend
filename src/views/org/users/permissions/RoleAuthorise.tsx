// erp-frontend/src/views/org/users/permissions/roles/RoleAuthorise.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import SimpleTabs from "@/compos/other/SimpleTabs";
import { http, unwrap, apiErrMsg } from "@/api/http";

export const formMeta = {
  title: "Role Authorisation",
  subtitle: "Module → Main Menu → options.",
};

/* ================= TYPES (INSIDE FILE) ================= */

type RoleView = { uid: string; role_name: string };

type RoleOption = {
  uuid: string;
  module_name: string;
  mainmenu: string;
  menu_group: string;
  submenulabel: string;
  actions: string; 
  selected_actions?: string[]; 
};

type Props = {
  role: RoleView | null;
  onBack: () => void;
};

/* ================= API ================= */

const API_PREFIX = "/org";

// ✅ single call: role-options returns menu + selected actions for given role
// GET /role-options?role_uuid=...
async function fetchRoleOptions(roleUUID?: string | null): Promise<RoleOption[]> {
  try {
    const qs = roleUUID ? `?role_uuid=${encodeURIComponent(roleUUID)}` : "";
    const res = await http.get(`${API_PREFIX}/role-options${qs}`);
    return unwrap<RoleOption[]>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

// ✅ keep save as-is (only fetch call removed)
// PUT /roles/{role_uuid}/permissions
const AUTH_URL = (roleUUID: string) =>
  `${API_PREFIX}/roles/${encodeURIComponent(roleUUID)}/permissions`;

type SavePayload = {
  role_uuid?: string; // backend should take from URL; keep optional (dev compatible)
  permissions: Array<{
    option_uuid: string;
    actions: string[];
  }>;
};

async function saveRolePermissions(roleUUID: string, payload: SavePayload) {
  try {
    const res = await http.put(AUTH_URL(roleUUID), payload);
    return unwrap<any>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ================= HELPERS ================= */

function uniq(xs: string[]) {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const x of xs) {
    const k = String(x || "").trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}

// IMPORTANT: normalize action keys to lowercase
function parseActions(s: string): string[] {
  return uniq(
    String(s || "")
      .split(",")
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean)
  );
}

function normalizeActionArray(arr?: string[]) {
  return uniq((arr || []).map((x) => String(x || "").trim().toLowerCase()).filter(Boolean));
}

function setIndeterminate(el: HTMLInputElement | null, v: boolean) {
  if (el) el.indeterminate = v;
}

export default function RoleAuthorise({ role, onBack }: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [opts, setOpts] = useState<RoleOption[]>([]);
  const [selectedAction, setSelectedAction] = useState<Record<string, Record<string, boolean>>>({});

  const actsOf = (o: RoleOption) => parseActions(o.actions);

  // ✅ single load: options + selected actions (depends on role)
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);

        const roleUUID = role?.uid || null;
        const data = await fetchRoleOptions(roleUUID);

        if (!alive) return;

        const list = Array.isArray(data) ? data : [];
        setOpts(list);

        // hydrate selection from selected_actions coming in each option
        const next: Record<string, Record<string, boolean>> = {};
        for (const o of list) {
          const picked: Record<string, boolean> = {};
          for (const a of normalizeActionArray(o.selected_actions)) {
            picked[a] = true;
          }
          if (Object.keys(picked).length) next[o.uuid] = picked;
        }
        setSelectedAction(next);
      } catch (e: any) {
        if (!alive) return;
        setOpts([]);
        setSelectedAction({});
        toast.error(e?.message || "Failed to load role options.");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [role?.uid]);

  // option state
  const isOptionAll = (o: RoleOption) => {
    const acts = actsOf(o);
    if (!acts.length) return false;
    const picked = selectedAction[o.uuid] || {};
    return acts.every((a) => !!picked[a]);
  };
  const isOptionNone = (o: RoleOption) => {
    const acts = actsOf(o);
    const picked = selectedAction[o.uuid] || {};
    return acts.every((a) => !picked[a]);
  };
  const isOptionIndet = (o: RoleOption) => !isOptionNone(o) && !isOptionAll(o);

  const toggleAction = (optionUUID: string, action: string) => {
    const k = String(action || "").trim().toLowerCase();
    if (!k) return;

    setSelectedAction((prev) => {
      const cur = { ...(prev[optionUUID] || {}) };
      cur[k] = !cur[k];
      return { ...prev, [optionUUID]: cur };
    });
  };

  const setOptionAll = (o: RoleOption, on: boolean) => {
    const acts = actsOf(o);
    setSelectedAction((prev) => {
      const cur = { ...(prev[o.uuid] || {}) };
      for (const a of acts) cur[a] = on;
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
        const acts = actsOf(o);
        const cur = { ...(n[o.uuid] || {}) };
        for (const a of acts) cur[a] = nextOn;
        n[o.uuid] = cur;
      }
      return n;
    });
  };

  // save
  const buildPayload = (): SavePayload | null => {
    if (!role?.uid) return null;

    const permissions: SavePayload["permissions"] = [];
    for (const o of opts) {
      const picked = selectedAction[o.uuid] || {};
      const selected = actsOf(o).filter((a) => !!picked[a]);
      if (selected.length) permissions.push({ option_uuid: o.uuid, actions: selected });
    }

    return { role_uuid: role.uid, permissions };
  };

  const onUpdate = async () => {
    const roleUUID = role?.uid;
    if (!roleUUID) return toast.error("Role not selected.");

    const payload = buildPayload();
    if (!payload) return toast.error("Invalid payload.");
    
    try {
      setSaving(true);
      await saveRolePermissions(roleUUID, payload);
      toast.success("Authorisation updated.");
      onBack();
    } catch (e: any) {
      toast.error("Test " + e?.message || "Failed to update authorisation.");
    } finally {
      setSaving(false);
    }
  };

  // tabs data
  const modules = useMemo(() => uniq(opts.map((x) => x.module_name)), [opts]);
  const [moduleIdx, setModuleIdx] = useState(0);

  useEffect(() => {
    if (!modules.length) return;
    setModuleIdx((i) => Math.min(i, modules.length - 1));
  }, [modules.length]);

  // indeterminate refs (module/mainmenu/group/option)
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

  // build module tabs with nested mainmenu tabs inside content
  const moduleTabs = useMemo(() => {
    return modules.map((m) => {
      const moduleList = opts.filter((x) => x.module_name === m);
      const st = moduleState(m);
      const menus = uniq(moduleList.map((x) => x.mainmenu));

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

  // update indeterminate flags for module headers (on selection change)
  useEffect(() => {
    for (const m of modules) {
      const st = moduleState(m);
      setIndeterminate(moduleChkRefs.current[m] || null, st.indet);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAction, modules]);

  return (
    <div className="p-0">
      <Card className="rounded-none border p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-semibold truncate">
            Authorise Role : <span className="font-bold">{role?.role_name || "—"}</span>
          </div>

          <Button className="rounded-none h-8" onClick={onUpdate} disabled={saving || loading || !role?.uid}>
            {saving ? "Updating…" : "Update"}
          </Button>
        </div>

        <div className="mt-3 min-h-[640px]">
          <SimpleTabs
            variant="vertical"
            activeIndex={moduleIdx}
            onTabChange={(idx) => setModuleIdx(idx)}
            tabs={moduleTabs as any}
          />
        </div>
      </Card>
    </div>
  );
}

/* ================= Nested content component ================= */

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
  actsOf: (o: RoleOption) => string[];

  toggleAction: (uuid: string, action: string) => void;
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

  // indeterminate updates: mainmenu headers + group + option rows
  useEffect(() => {
    // mainmenu
    for (const mm of menus) {
      const key = `${moduleName}__${mm}`;
      const st = menuState(moduleName, mm);
      setIndeterminate(menuChkRefs.current[key] || null, st.indet);
    }

    // menugroup
    for (const [grp, list] of groups) {
      const all = list.length > 0 && list.every(isOptionAll);
      const none = list.length === 0 || list.every(isOptionNone);
      setIndeterminate(groupChkRefs.current[`${moduleName}__${activeMenu}__${grp}`] || null, !none && !all);
    }

    // option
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
      {/* mainmenu tabs */}
      <div className="h-[64px] border border-border rounded-none">
        <SimpleTabs
          variant="horizontal"
          distributeTab
          activeIndex={menuIdx}
          onTabChange={(idx) => setMenuIdx(idx)}
          tabs={menuTabs as any}
        />
      </div>

      {/* options */}
      <div className="flex-1 min-h-0 border border-border rounded-none p-3 overflow-auto">
        {!activeMenu ? (
          <div className="text-[12px] text-muted-foreground">Select menu.</div>
        ) : !viewOpts.length ? (
          <div className="text-[12px] text-muted-foreground">No options found.</div>
        ) : (
          <div className="space-y-4">
            {groups.map(([grp, list]) => {
              const grpKey = `${moduleName}__${activeMenu}__${grp}`;
              const allGrp = list.length > 0 && list.every(isOptionAll);

              return (
                <div key={grp} className="border border-border rounded-none">
                  {/* MenuGroup select-all */}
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

                  <div className="p-2 space-y-2">
                    {list.map((o) => {
                      const acts = actsOf(o);
                      const picked = selectedAction[o.uuid] || {};
                      const allOpt = isOptionAll(o);

                      return (
                        <div key={o.uuid} className="border border-border rounded-none p-2">
                          {/* SubMenuLabel select-all */}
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

                          {/* actions */}
                          <div className="mt-2 flex flex-wrap gap-4">
                            {acts.length ? (
                              acts.map((a) => (
                                <label key={a} className="flex items-center gap-2 text-[12px] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="h-4 w-4"
                                    checked={!!picked[a]}
                                    onChange={() => toggleAction(o.uuid, a)}
                                  />
                                  <span className="capitalize">{a}</span>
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

(RoleAuthorise as any).formMeta = formMeta;
