"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import SimpleTabs from "@/compos/other/SimpleTabs";
import LoaderCentered from "@/compos/other/LoaderCentered";

import { useMenuStore } from "@/store/menu.store";
import {
  getNotificationMenuSelections,
  listMenusByModule,
  saveNotificationMenuSelections,
} from "../settings.api";

import type { SettingsMenuItem } from "../settings.types";

type NotifOption = {
  menu_id: string;
  module_name: string;
  mainmenu: string;
  menu_group: string;
  submenulabel: string;
  route: string;
};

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

function setIndeterminate(el: HTMLInputElement | null, v: boolean) {
  if (el) el.indeterminate = v;
}

function normalizeMenuRows(
  moduleKey: string,
  rows: SettingsMenuItem[],
): NotifOption[] {
  return (rows || [])
    .filter((x) => x?.id && x?.submenulabel)
    .map((x) => ({
      menu_id: String(x.id),
      module_name: String(moduleKey || "").trim(),
      mainmenu: String(x.mainmenu || "Others").trim() || "Others",
      menu_group: String(x.menu_group || "Others").trim() || "Others",
      submenulabel: String(x.submenulabel || "").trim(),
      route: String(x.route || "").trim(),
    }))
    .sort((a, b) => {
      const aa =
        `${a.mainmenu}|${a.menu_group}|${a.submenulabel}|${a.menu_id}`.toLowerCase();
      const bb =
        `${b.mainmenu}|${b.menu_group}|${b.submenulabel}|${b.menu_id}`.toLowerCase();
      return aa.localeCompare(bb);
    });
}

export default function NotificationsSettingsForm() {
  const {
    authorizedModules,
    initialized,
    initializeFromAuthorizedModules,
  } = useMenuStore();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [opts, setOpts] = useState<NotifOption[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [initialSelected, setInitialSelected] = useState<Record<string, boolean>>(
    {},
  );

  const modules = useMemo(() => uniq(opts.map((x) => x.module_name)), [opts]);
  const [moduleIdx, setModuleIdx] = useState(0);

  const moduleChkRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const menuChkRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const groupChkRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const optChkRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!initialized) initializeFromAuthorizedModules();
  }, [initialized, initializeFromAuthorizedModules]);

  useEffect(() => {
    let alive = true;

    (async () => {
      if (!initialized) return;

      try {
        setLoading(true);

        const selectedMenuIds = await getNotificationMenuSelections();

        const allRows = await Promise.all(
          (authorizedModules || []).map(async (m) => {
            const moduleKey = String(m.key || "").trim();
            if (!moduleKey) return [];
            const rows = await listMenusByModule(moduleKey);
            return normalizeMenuRows(moduleKey, rows);
          }),
        );

        if (!alive) return;

        const flat = allRows.flat();
        setOpts(flat);

        const nextSelected: Record<string, boolean> = {};
        selectedMenuIds.forEach((id) => {
          nextSelected[String(id)] = true;
        });

        setSelected(nextSelected);
        setInitialSelected(nextSelected);
      } catch (e: any) {
        if (!alive) return;
        setOpts([]);
        setSelected({});
        setInitialSelected({});
        toast.error(e?.message || "Failed to load notification settings.");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [initialized, authorizedModules]);

  useEffect(() => {
    if (!modules.length) return;
    setModuleIdx((i) => Math.min(i, modules.length - 1));
  }, [modules.length]);

  const changed = useMemo(() => {
    const a = Object.keys(selected)
      .filter((k) => !!selected[k])
      .sort();
    const b = Object.keys(initialSelected)
      .filter((k) => !!initialSelected[k])
      .sort();
    return JSON.stringify(a) !== JSON.stringify(b);
  }, [selected, initialSelected]);

  const isOptionChecked = (o: NotifOption) => !!selected[o.menu_id];

  const toggleOption = (menuId: string) => {
    setSelected((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  const setOption = (menuId: string, on: boolean) => {
    setSelected((prev) => ({
      ...prev,
      [menuId]: on,
    }));
  };

  const toggleAllForOptions = (list: NotifOption[]) => {
    if (!list.length) return;
    const allNow = list.every((o) => isOptionChecked(o));
    const nextOn = !allNow;

    setSelected((prev) => {
      const next = { ...prev };
      list.forEach((o) => {
        next[o.menu_id] = nextOn;
      });
      return next;
    });
  };

  const moduleState = (m: string) => {
    const list = opts.filter((x) => x.module_name === m);
    if (!list.length) return { all: false, none: true, indet: false };
    const all = list.every((o) => isOptionChecked(o));
    const none = list.every((o) => !isOptionChecked(o));
    return { all, none, indet: !none && !all };
  };

  const menuState = (m: string, mm: string) => {
    const list = opts.filter((x) => x.module_name === m && x.mainmenu === mm);
    if (!list.length) return { all: false, none: true, indet: false };
    const all = list.every((o) => isOptionChecked(o));
    const none = list.every((o) => !isOptionChecked(o));
    return { all, none, indet: !none && !all };
  };

  const handleReset = () => {
    setSelected(initialSelected);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const menu_ids = Object.keys(selected)
        .filter((k) => !!selected[k])
        .sort();

      await saveNotificationMenuSelections(menu_ids);
      setInitialSelected(selected);
      toast.success("Notification settings saved.");
    } catch (e: any) {
      toast.error(e?.message || "Failed to save notification settings.");
    } finally {
      setSaving(false);
    }
  };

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
            selected={selected}
            setIndeterminate={setIndeterminate}
            isOptionChecked={isOptionChecked}
            toggleOption={toggleOption}
            setOption={setOption}
            toggleAllForOptions={toggleAllForOptions}
          />
        ),
      };
    });
  }, [modules, opts, selected]);

  useEffect(() => {
    for (const m of modules) {
      const st = moduleState(m);
      setIndeterminate(moduleChkRefs.current[m] || null, st.indet);
    }
  }, [selected, modules]);

  if (loading || !initialized) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <LoaderCentered />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 min-h-0">
        <Card className="rounded-none border p-3 h-full flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold">
                Notification Screen Selection
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Module → Main Menu → Menu Group → Sub Menu. Saved value is menu
                id only.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-none h-8"
                onClick={handleReset}
                disabled={saving || loading || !changed}
              >
                Reset
              </Button>

              <Button
                type="button"
                className="rounded-none h-8"
                onClick={handleSave}
                disabled={saving || loading || !changed}
              >
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>

          <div className="mt-3 flex-1 min-h-0">
            {!modules.length ? (
              <div className="text-[12px] text-muted-foreground">
                No menu options found.
              </div>
            ) : (
              <SimpleTabs
                variant="vertical"
                activeIndex={moduleIdx}
                onTabChange={(idx) => setModuleIdx(idx)}
                tabs={moduleTabs as any}
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function ModuleContent(props: {
  moduleName: string;
  moduleList: NotifOption[];
  menus: string[];

  menuState: (m: string, mm: string) => {
    all: boolean;
    none: boolean;
    indet: boolean;
  };

  menuChkRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  groupChkRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  optChkRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;

  selected: Record<string, boolean>;

  setIndeterminate: (el: HTMLInputElement | null, v: boolean) => void;

  isOptionChecked: (o: NotifOption) => boolean;
  toggleOption: (menuId: string) => void;
  setOption: (menuId: string, on: boolean) => void;
  toggleAllForOptions: (list: NotifOption[]) => void;
}) {
  const {
    moduleName,
    moduleList,
    menus,
    menuState,
    menuChkRefs,
    groupChkRefs,
    optChkRefs,
    selected,
    setIndeterminate,
    isOptionChecked,
    toggleOption,
    toggleAllForOptions,
  } = props;

  const [menuIdx, setMenuIdx] = useState(0);

  useEffect(() => {
    if (!menus.length) return;
    setMenuIdx((i) => Math.min(i, menus.length - 1));
  }, [menus.length]);

  const activeMenu = menus[menuIdx] || "";
  const viewOpts = useMemo(
    () => moduleList.filter((x) => x.mainmenu === activeMenu),
    [moduleList, activeMenu],
  );

  const groups = useMemo(() => {
    const m = new Map<string, NotifOption[]>();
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
      const all = list.length > 0 && list.every((o) => isOptionChecked(o));
      const none = list.length === 0 || list.every((o) => !isOptionChecked(o));
      setIndeterminate(
        groupChkRefs.current[`${moduleName}__${activeMenu}__${grp}`] || null,
        !none && !all,
      );
    }

    for (const o of viewOpts) {
      setIndeterminate(optChkRefs.current[o.menu_id] || null, false);
    }
  }, [selected, menus, moduleName, activeMenu, groups, viewOpts]);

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
  }, [menus, moduleList, selected]);

  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-2">
      <div className="h-[64px] border border-border rounded-none">
        <SimpleTabs
          variant="horizontal"
          distributeTab
          activeIndex={menuIdx}
          onTabChange={(idx) => setMenuIdx(idx)}
          tabs={menuTabs as any}
        />
      </div>

      <div className="flex-1 min-h-0 border border-border rounded-none p-3 overflow-auto">
        {!activeMenu ? (
          <div className="text-[12px] text-muted-foreground">Select menu.</div>
        ) : !viewOpts.length ? (
          <div className="text-[12px] text-muted-foreground">
            No options found.
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map(([grp, list]) => {
              const grpKey = `${moduleName}__${activeMenu}__${grp}`;
              const allGrp = list.length > 0 && list.every((o) => isOptionChecked(o));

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

                  <div className="p-2 space-y-2">
                    {list.map((o) => (
                      <div
                        key={o.menu_id}
                        className="border border-border rounded-none p-2"
                      >
                        <label className="flex items-start gap-2 text-[12px] cursor-pointer">
                          <input
                            ref={(el) => void (optChkRefs.current[o.menu_id] = el)}
                            type="checkbox"
                            checked={!!selected[o.menu_id]}
                            onChange={() => toggleOption(o.menu_id)}
                            className="h-4 w-4 mt-0.5"
                          />

                          <div className="min-w-0">
                            <div className="font-semibold leading-tight">
                              {o.submenulabel} ({o.menu_id})
                            </div>
                          </div>
                        </label>
                      </div>
                    ))}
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