// src\views\profile\settings\forms\GeneralSettingsForm.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import LoaderCentered from "@/compos/other/LoaderCentered";
import SmartSelect from "@/compos/other/SmartSelect";
import { useMenuStore } from "@/store/menu.store";
import { useThemeStore } from "@/store/theme.store";
import { toast } from "react-toastify";

import {
  getUserSettings,
  listMenusByModule,
  saveUserSettings,
} from "../settings.api";

import type {
  GeneralSettingsValues,
  LandingRouteOption,
  MenuLayoutMode,
  SettingsMenuItem,
  ThemeMode,
  UserSettingKVRow,
} from "../settings.types";

function kvMap(rows: UserSettingKVRow[]) {
  const map = new Map<string, any>();
  rows.forEach((r) => {
    map.set(`${r.scope}::${r.key}`, r.value_json);
  });
  return map;
}

function normalizeTheme(v: string): ThemeMode {
  if (
    v === "light" ||
    v === "dark" ||
    v === "ocean" ||
    v === "sunset" ||
    v === "emerald"
  ) {
    return v;
  }
  return "light";
}

function cleanText(v: any, fallback = "") {
  const s = String(v ?? "").trim();
  return s || fallback;
}

function readSettingValue(v: any, fallback = ""): string {
  if (v == null) return fallback;

  if (typeof v === "string") {
    const s = v.trim();
    if (!s) return fallback;

    try {
      const parsed = JSON.parse(s);
      if (parsed == null) return fallback;
      return String(parsed).trim();
    } catch {
      return s;
    }
  }

  return String(v).trim();
}

function buildLandingRouteOptions(
  menus: SettingsMenuItem[],
): LandingRouteOption[] {
  return menus
    .filter((m) => !!m?.id && !!m?.submenulabel)
    .map((m) => {
      const mainmenu = cleanText(m.mainmenu, "Others");
      const menu_group = cleanText(m.menu_group, "Others");
      const submenulabel = cleanText(m.submenulabel, "Untitled");
      const menu_id = String(m.id);
      const route = cleanText(m.route);

      return {
        menu_id,
        mainmenu,
        menu_group,
        submenulabel,
        route,
        label: `${mainmenu} → ${menu_group} → ${submenulabel} (${menu_id})`,
      };
    })
    .sort((a, b) => {
      const aa =
        `${a.mainmenu}|${a.menu_group}|${a.submenulabel}|${a.menu_id}`.toLowerCase();
      const bb =
        `${b.mainmenu}|${b.menu_group}|${b.submenulabel}|${b.menu_id}`.toLowerCase();
      return aa.localeCompare(bb);
    });
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "ocean", label: "Ocean" },
  { value: "sunset", label: "Sunset" },
  { value: "emerald", label: "Emerald" },
];

const MENU_LAYOUT_OPTIONS: { value: MenuLayoutMode; label: string }[] = [
  { value: "left", label: "Left Sidebar" },
  { value: "top", label: "Top Mega Menu" },
];

function SelectField(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  hint?: string;
}) {
  const { label, value, onChange, options, placeholder, disabled, hint } =
    props;

  return (
    <div className="border rounded-md p-3 bg-[hsl(var(--card))]">
      <label className="block text-sm font-medium mb-1.5">{label}</label>

      <div className="h-9">
        <SmartSelect
          type="single"
          value={value}
          options={options}
          border
          disabled={disabled}
          placeholder={placeholder || "Select"}
          onChange={(v) => onChange(String(v || ""))}
        />
      </div>

      {hint ? (
        <p className="text-xs text-muted-foreground mt-2 leading-snug">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function SummaryRow(props: { label: string; value?: React.ReactNode }) {
  return (
    <div>
      <span className="text-muted-foreground">{props.label}:</span>{" "}
      <span>{props.value || "-"}</span>
    </div>
  );
}

function GeneralSettingsForm() {
  const {
    authorizedModules,
    initialized,
    initializeFromAuthorizedModules,
    activeModule,
    workingModule,
  } = useMenuStore();

  const { theme: currentTheme, setTheme } = useThemeStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [moduleMenus, setModuleMenus] = useState<SettingsMenuItem[]>([]);
  const [menusLoading, setMenusLoading] = useState(false);
  const [menusLoadedOnce, setMenusLoadedOnce] = useState(false);

  const [initialValues, setInitialValues] = useState<GeneralSettingsValues>({
    menuLayout: "left",
    theme: "light",
    landingModule: "",
    landingMenuId: "",
  });

  const [values, setValues] = useState<GeneralSettingsValues>({
    menuLayout: "left",
    theme: "light",
    landingModule: "",
    landingMenuId: "",
  });

  const moduleOptions = useMemo(() => {
    return (authorizedModules || []).map((m) => ({
      value: String(m.key || ""),
      label: String(m.label || m.key || ""),
    }));
  }, [authorizedModules]);

  const landingRouteMeta = useMemo(() => {
    return buildLandingRouteOptions(moduleMenus);
  }, [moduleMenus]);

  const landingRouteOptions = useMemo(() => {
    return landingRouteMeta.map((x) => ({
      value: x.menu_id,
      label: x.label,
    }));
  }, [landingRouteMeta]);

  const selectedLandingRoute = useMemo(() => {
    return landingRouteMeta.find((x) => x.menu_id === values.landingMenuId);
  }, [landingRouteMeta, values.landingMenuId]);

  const changed = useMemo(() => {
    return JSON.stringify(values) !== JSON.stringify(initialValues);
  }, [values, initialValues]);

  useEffect(() => {
    if (!initialized) {
      initializeFromAuthorizedModules();
    }
  }, [initialized, initializeFromAuthorizedModules]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        setLoading(true);

        const dto = await getUserSettings();
        const rows = Array.isArray(dto?.rows) ? dto.rows : [];
        const map = kvMap(rows);

        const next: GeneralSettingsValues = {
          menuLayout:
            readSettingValue(
              map.get("ui::menu_layout"),
              localStorage.getItem("menuLayout") || "left",
            ) === "top"
              ? "top"
              : "left",

          theme: normalizeTheme(
            readSettingValue(
              map.get("ui::theme"),
              localStorage.getItem("hrm-ui-theme") || currentTheme || "light",
            ),
          ),

          landingModule: readSettingValue(
            map.get("ui::landing_module"),
            localStorage.getItem("landingModule") ||
              localStorage.getItem("activeModule") ||
              activeModule ||
              "",
          ),

          landingMenuId: readSettingValue(
            map.get("ui::landing_route"),
            localStorage.getItem("landingMenuId") || "",
          ),
        };

        if (cancelled) return;

        setValues(next);
        setInitialValues(next);
      } catch (e: any) {
        toast.error(e?.message || "Failed to load settings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [activeModule, currentTheme]);

  useEffect(() => {
    let cancelled = false;

    async function loadModuleMenus() {
      if (!values.landingModule) {
        setModuleMenus([]);
        setMenusLoadedOnce(false);
        return;
      }

      try {
        setMenusLoading(true);
        setMenusLoadedOnce(false);

        const rows = await listMenusByModule(values.landingModule);

        if (!cancelled) {
          setModuleMenus(rows || []);
          setMenusLoadedOnce(true);
        }
      } catch (e: any) {
        if (!cancelled) {
          setModuleMenus([]);
          setMenusLoadedOnce(true);
          toast.error(e?.message || "Failed to load landing menu options");
        }
      } finally {
        if (!cancelled) setMenusLoading(false);
      }
    }

    loadModuleMenus();

    return () => {
      cancelled = true;
    };
  }, [values.landingModule]);

  useEffect(() => {
    if (!values.landingModule) return;
    if (!values.landingMenuId) return;
    if (!menusLoadedOnce) return;

    const exists = moduleMenus.some(
      (m) => String(m.id) === values.landingMenuId,
    );

    if (!exists) {
      setValues((prev) => ({ ...prev, landingMenuId: "" }));
    }
  }, [
    moduleMenus,
    values.landingMenuId,
    values.landingModule,
    menusLoadedOnce,
  ]);

  const handleReset = () => {
    setValues(initialValues);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const rows: UserSettingKVRow[] = [
        {
          scope: "ui",
          key: "menu_layout",
          value_json: values.menuLayout,
        },
        {
          scope: "ui",
          key: "theme",
          value_json: values.theme,
        },
        {
          scope: "ui",
          key: "landing_module",
          value_json: values.landingModule || null,
        },
        {
          scope: "ui",
          key: "landing_route",
          value_json: values.landingMenuId || null,
        },
      ];

      await saveUserSettings({ rows });

      localStorage.setItem("menuLayout", values.menuLayout);
      localStorage.setItem("hrm-ui-theme", values.theme);

      if (values.landingModule) {
        localStorage.setItem("landingModule", values.landingModule);
      } else {
        localStorage.removeItem("landingModule");
      }

      if (values.landingMenuId) {
        localStorage.setItem("landingMenuId", values.landingMenuId);
      } else {
        localStorage.removeItem("landingMenuId");
      }

      setTheme(values.theme);
      setInitialValues(values);

      toast.success("Settings saved");

      setTimeout(() => {
        window.location.reload();
      }, 300);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !initialized) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <LoaderCentered />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-3 md:px-4">
        <h2 className="text-sm font-semibold">General Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Configure menu layout, theme, and landing screen preferences.
        </p>
      </div>

      <div className="border-b px-3 py-2">
        <p className="text-xs text-muted-foreground">
          These preferences are saved for the current user only.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <SelectField
            label="Menu Layout"
            value={values.menuLayout}
            onChange={(v) =>
              setValues((prev) => ({
                ...prev,
                menuLayout: v === "top" ? "top" : "left",
              }))
            }
            options={MENU_LAYOUT_OPTIONS}
            placeholder="Select menu layout"
            hint="Choose whether the app opens with left sidebar navigation or top mega menu navigation."
          />

          <SelectField
            label="Theme"
            value={values.theme}
            onChange={(v) =>
              setValues((prev) => ({
                ...prev,
                theme: normalizeTheme(v),
              }))
            }
            options={THEME_OPTIONS}
            placeholder="Select theme"
            hint="Available themes are Light, Dark, Ocean, Sunset, and Emerald."
          />

          <SelectField
            label="Landing Module"
            value={values.landingModule}
            onChange={(v) =>
              setValues((prev) => ({
                ...prev,
                landingModule: v,
                landingMenuId: "",
              }))
            }
            options={moduleOptions}
            placeholder="Select landing module"
            hint={`Current active module: ${workingModule || activeModule || "-"}`}
          />

          <SelectField
            label="Landing Menu"
            value={values.landingMenuId}
            onChange={(v) =>
              setValues((prev) => ({
                ...prev,
                landingMenuId: v,
              }))
            }
            options={landingRouteOptions}
            placeholder={
              menusLoading ? "Loading menu options..." : "Select landing menu"
            }
            disabled={!values.landingModule || menusLoading}
            hint={
              selectedLandingRoute
                ? `Route: ${selectedLandingRoute.route || "-"}`
                : "Shows Main Menu → Menu Group → Submenu Label (Menu ID). Saved value is the menu id."
            }
          />
        </div>

        <div className="mt-4 border rounded-md p-3 bg-[hsl(var(--card))]">
          <h3 className="text-sm font-semibold mb-2">
            Current Selection Summary
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <SummaryRow label="Menu Layout" value={values.menuLayout} />
            <SummaryRow label="Theme" value={values.theme} />
            <SummaryRow
              label="Landing Module"
              value={values.landingModule || "-"}
            />
            <SummaryRow
              label="Landing Menu Id"
              value={values.landingMenuId || "-"}
            />
            <SummaryRow
              label="Landing Main Menu"
              value={selectedLandingRoute?.mainmenu || "-"}
            />
            <SummaryRow
              label="Landing Menu Group"
              value={selectedLandingRoute?.menu_group || "-"}
            />
            <SummaryRow
              label="Landing Sub Menu"
              value={selectedLandingRoute?.submenulabel || "-"}
            />
            <SummaryRow
              label="Landing Route"
              value={selectedLandingRoute?.route || "-"}
            />
          </div>
        </div>
      </div>

      <div className="border-t px-3 py-2 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-none"
          onClick={handleReset}
          disabled={!changed || saving}
        >
          Reset
        </Button>

        <Button
          type="button"
          size="sm"
          className="rounded-none"
          onClick={handleSave}
          disabled={saving || !changed}
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}

export default GeneralSettingsForm;