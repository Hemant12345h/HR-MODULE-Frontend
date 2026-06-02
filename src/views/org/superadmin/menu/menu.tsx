// src/views/org/superadmin/authoptions/menu.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

import { http, unwrap, apiErrMsg } from "@/api/http";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import SearchInput from "@/compos/other/SearchInput";
import LoaderCentered from "@/compos/other/LoaderCentered";
import ResponsiveDataTable, {
  type RdtColumn,
  type RdtAction,
} from "@/compos/other/ResponsiveDataTable";
import { showConfirmToast } from "@/compos/other/ConfirmToast";

import { cn } from "@/lib/utils";
import {
  Plus,
  Pencil,
  Trash2,
  Layers,
  ListTree,
  SquareMousePointer,
} from "lucide-react";

export const formMeta = {
  title: "Auth Options (Menu Builder)",
  subtitle: "Superadmin: manage modules, menus, submenus and action buttons.",
};

const API_PREFIX = "/org/superadmin/menu";

/* ---------------- small http helpers ---------------- */

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function post<T>(url: string, data?: any) {
  try {
    const res = await http.post(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function put<T>(url: string, data?: any) {
  try {
    const res = await http.put(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function delReq<T>(url: string, config?: any) {
  try {
    const res = await http.delete(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- types ---------------- */

type MenuModule = {
  module_key: string;
  label: string;
  description?: string | null;
  icon: string;
  route: string;
  seq: number;
  active: boolean;
};

type MenuMain = {
  mmid: number;
  module: string;
  mainmenu: string;
  mainicon: string;
  seq: number;
  active: boolean;
};

type MenuSub = {
  code: string;
  mmid: number;
  menu_group?: string | null;
  submenulabel: string;
  submenuicon: string;
  route: string;
  seq: number;
  ms_uuid: string;
};

type MenuAction = {
  id: number;
  ms_code: string;
  action_key: string;
  label?: string | null;
  seq: number;
  active: boolean;
};

/* ---------------- APIs ---------------- */

async function apiListModules(): Promise<MenuModule[]> {
  return get<MenuModule[]>(`${API_PREFIX}/modules`);
}
async function apiCreateModule(payload: Partial<MenuModule>): Promise<any> {
  return post<any>(`${API_PREFIX}/modules`, payload);
}

async function apiListMenuMain(moduleKey: string): Promise<MenuMain[]> {
  return get<MenuMain[]>(`${API_PREFIX}/menu-main`, {
    params: { module: moduleKey },
  });
}
async function apiCreateMenuMain(payload: Partial<MenuMain>): Promise<any> {
  return post<any>(`${API_PREFIX}/menu-main`, payload);
}
async function apiUpdateMenuMain(
  mmid: number,
  payload: Partial<MenuMain>,
): Promise<any> {
  return put<any>(
    `${API_PREFIX}/menu-main/${encodeURIComponent(String(mmid))}`,
    payload,
  );
}
async function apiDeleteMenuMain(mmid: number, remarks: string): Promise<any> {
  return delReq<any>(
    `${API_PREFIX}/menu-main/${encodeURIComponent(String(mmid))}`,
    { data: { remarks } },
  );
}

async function apiListMenuSub(mmid: number): Promise<MenuSub[]> {
  return get<MenuSub[]>(`${API_PREFIX}/menu-sub`, { params: { mmid } });
}
async function apiCreateMenuSub(payload: Partial<MenuSub>): Promise<any> {
  return post<any>(`${API_PREFIX}/menu-sub`, payload);
}
async function apiUpdateMenuSub(
  code: string,
  payload: Partial<MenuSub>,
): Promise<any> {
  return put<any>(
    `${API_PREFIX}/menu-sub/${encodeURIComponent(code)}`,
    payload,
  );
}
async function apiDeleteMenuSub(code: string, remarks: string): Promise<any> {
  return delReq<any>(`${API_PREFIX}/menu-sub/${encodeURIComponent(code)}`, {
    data: { remarks },
  });
}

async function apiListActions(msCode: string): Promise<MenuAction[]> {
  return get<MenuAction[]>(`${API_PREFIX}/menu-sub-actions`, {
    params: { ms_code: msCode },
  });
}
async function apiCreateAction(payload: Partial<MenuAction>): Promise<any> {
  return post<any>(`${API_PREFIX}/menu-sub-actions`, payload);
}
async function apiUpdateAction(
  id: number,
  payload: Partial<MenuAction>,
): Promise<any> {
  return put<any>(
    `${API_PREFIX}/menu-sub-actions/${encodeURIComponent(String(id))}`,
    payload,
  );
}
async function apiDeleteAction(id: number, remarks: string): Promise<any> {
  return delReq<any>(
    `${API_PREFIX}/menu-sub-actions/${encodeURIComponent(String(id))}`,
    { data: { remarks } },
  );
}

/* ---------------- helpers ---------------- */

function toLowerKey(v: any) {
  return String(v ?? "")
    .trim()
    .toLowerCase();
}

function autoIconPath(mmid: number, code: string) {
  const mm = Number(mmid || 0);
  const c = String(code || "").trim();
  if (!mm || !c) return "";
  return `img/${mm}/${c}.png`;
}

/* ---------------- page ---------------- */

export default function AuthOptionsMenuPage() {
  const [loading, setLoading] = useState(false);

  // left-most: modules
  const [modules, setModules] = useState<MenuModule[]>([]);
  const [modQ, setModQ] = useState("");
  const [pickedModule, setPickedModule] = useState<MenuModule | null>(null);

  // right: menu_main list for module
  const [mains, setMains] = useState<MenuMain[]>([]);
  const [mainQ, setMainQ] = useState("");
  const [pickedMain, setPickedMain] = useState<MenuMain | null>(null);

  // next: submenu list for main
  const [subs, setSubs] = useState<MenuSub[]>([]);
  const [subQ, setSubQ] = useState("");
  const [pickedSub, setPickedSub] = useState<MenuSub | null>(null);

  // last: actions list for submenu
  const [actions, setActions] = useState<MenuAction[]>([]);

  const reqSeq = useRef(0);

  const loadModules = async () => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const list = await apiListModules();
      if (seq !== reqSeq.current) return;
      setModules(Array.isArray(list) ? list : []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load modules.");
      setModules([]);
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  const loadMains = async (moduleKey: string) => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const list = await apiListMenuMain(moduleKey);
      if (seq !== reqSeq.current) return;
      setMains(Array.isArray(list) ? list : []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load main menus.");
      setMains([]);
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  const loadSubs = async (mmid: number) => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const list = await apiListMenuSub(mmid);
      if (seq !== reqSeq.current) return;
      setSubs(Array.isArray(list) ? list : []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load submenus.");
      setSubs([]);
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  const loadActions = async (msCode: string) => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const list = await apiListActions(msCode);
      if (seq !== reqSeq.current) return;
      setActions(Array.isArray(list) ? list : []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load actions.");
      setActions([]);
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    loadModules();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPickedMain(null);
    setPickedSub(null);
    setMains([]);
    setSubs([]);
    setActions([]);

    const key = String(pickedModule?.module_key || "").trim();
    if (key) loadMains(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickedModule?.module_key]);

  useEffect(() => {
    setPickedSub(null);
    setSubs([]);
    setActions([]);

    const mmid = Number(pickedMain?.mmid || 0);
    if (mmid) loadSubs(mmid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickedMain?.mmid]);

  useEffect(() => {
    setActions([]);

    const code = String(pickedSub?.code || "").trim();
    if (code) loadActions(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickedSub?.code]);

  const filteredModules = useMemo(() => {
    const q = modQ.trim().toLowerCase();
    const list = (modules || [])
      .slice()
      .sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
    if (!q) return list;
    return list.filter((m) =>
      String(m.label || "")
        .toLowerCase()
        .includes(q),
    );
  }, [modules, modQ]);

  const filteredMains = useMemo(() => {
    const q = mainQ.trim().toLowerCase();
    const list = (mains || [])
      .slice()
      .sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
    if (!q) return list;
    return list.filter((m) => {
      const hay = [String(m.mmid), m.mainmenu].join(" | ").toLowerCase();
      return hay.includes(q);
    });
  }, [mains, mainQ]);

  const filteredSubs = useMemo(() => {
    const q = subQ.trim().toLowerCase();
    const list = (subs || [])
      .slice()
      .sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
    if (!q) return list;
    return list.filter((s) => {
      const hay = [s.code, s.submenulabel, s.route].join(" | ").toLowerCase();
      return hay.includes(q);
    });
  }, [subs, subQ]);

  const filteredActions = useMemo(() => {
    return (actions || []).slice().sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
  }, [actions]);

  /* ---------------- add/edit/delete actions ---------------- */

  const onAddModule = () => {
    const draft: Partial<MenuModule> = {
      module_key: "",
      label: "",
      icon: "",
      route: "",
      seq: 0,
      active: true,
    };

    showPromptForm({
      title: "Add Module",
      fields: [
        {
          k: "module_key",
          label: "Module Key",
          placeholder: "org / procx / vms ...",
          required: true,
        },
        {
          k: "label",
          label: "Label",
          placeholder: "Module label",
          required: true,
        },
        {
          k: "icon",
          label: "Icon",
          placeholder: "icon name/path",
          required: true,
        },
        {
          k: "route",
          label: "Route",
          placeholder: "/modules/...",
          required: true,
        },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
      ],
      initial: draft as any,
      onYes: async (v) => {
        await apiCreateModule({
          module_key: String(v.module_key || "").trim(),
          label: String(v.label || "").trim(),
          icon: String(v.icon || "").trim(),
          route: String(v.route || "").trim(),
          seq: Number(v.seq || 0),
          active: true,
        });
        toast.success("Module added.");
        await loadModules();
      },
    });
  };

  const onAddMainMenu = () => {
    const mod = String(pickedModule?.module_key || "").trim();
    if (!mod) return toast.error("Pick a module first.");

    showPromptForm({
      title: `Add Main Menu`,
      fields: [
        {
          k: "mmid",
          label: "MMID (unique)",
          placeholder: "1001",
          required: true,
        },
        {
          k: "mainmenu",
          label: "Main Menu",
          placeholder: "Dashboard / Register ...",
          required: true,
        },
        {
          k: "mainicon",
          label: "Main Icon",
          placeholder: "icon name",
          required: true,
        },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
      ],
      initial: { mmid: "", mainmenu: "", mainicon: "", seq: "0" },
      onYes: async (v) => {
        await apiCreateMenuMain({
          mmid: Number(v.mmid),
          module: mod,
          mainmenu: String(v.mainmenu || "").trim(),
          mainicon: String(v.mainicon || "").trim(),
          seq: Number(v.seq || 0),
          active: true,
        });
        toast.success("Main menu added.");
        await loadMains(mod);
      },
    });
  };

  const onAddSubmenu = () => {
    const mmid = Number(pickedMain?.mmid || 0);
    if (!mmid) return toast.error("Pick a main menu first.");

    showPromptForm({
      title: `Add Submenu (mmid: ${mmid})`,
      fields: [
        {
          k: "code",
          label: "Code (unique)",
          placeholder: "vms_cert_register",
          required: true,
        },
        {
          k: "menu_group",
          label: "Menu Group",
          placeholder: "(optional)",
          required: false,
        },
        {
          k: "submenulabel",
          label: "Submenu Label",
          placeholder: "Certificates Register",
          required: true,
        },
        {
          k: "route",
          label: "Route",
          placeholder: "/vms/cert/register",
          required: true,
        },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
      ],
      initial: {
        code: "",
        menu_group: "",
        submenulabel: "",
        route: "",
        seq: "0",
      },
      onYes: async (v) => {
        const code = String(v.code || "").trim();
        await apiCreateMenuSub({
          code,
          mmid,
          menu_group: String(v.menu_group || "").trim() || null,
          submenulabel: String(v.submenulabel || "").trim(),
          route: String(v.route || "").trim(),
          seq: Number(v.seq || 0),
          submenuicon: autoIconPath(mmid, code),
        });
        toast.success("Submenu added.");
        await loadSubs(mmid);
      },
    });
  };

  const onAddAction = () => {
    const msCode = String(pickedSub?.code || "").trim();
    if (!msCode) return toast.error("Pick a submenu first.");

    showPromptForm({
      title: `Add Action (ms_code: ${msCode})`,
      fields: [
        {
          k: "action_key",
          label: "Action Key (lowercase)",
          placeholder: "add / edit / delete / update ...",
          required: true,
        },
        {
          k: "label",
          label: "Label",
          placeholder: "(optional)",
          required: false,
        },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
      ],
      initial: { action_key: "", label: "", seq: "0" },
      onYes: async (v) => {
        await apiCreateAction({
          ms_code: msCode,
          action_key: toLowerKey(v.action_key),
          label: String(v.label || "").trim() || null,
          seq: Number(v.seq || 0),
          active: true,
        });
        toast.success("Action added.");
        await loadActions(msCode);
      },
    });
  };

  const onEditMain = (row: MenuMain) => {
    showPromptForm({
      title: `Edit Main Menu (mmid: ${row.mmid})`,
      fields: [
        { k: "mainmenu", label: "Main Menu", placeholder: "", required: true },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
      ],
      initial: { mainmenu: row.mainmenu, seq: String(row.seq ?? 0) },
      onYes: async (v) => {
        await apiUpdateMenuMain(row.mmid, {
          mainmenu: String(v.mainmenu || "").trim(),
          seq: Number(v.seq || 0),
        });
        toast.success("Main menu updated.");
        const mod = String(pickedModule?.module_key || "").trim();
        if (mod) await loadMains(mod);
      },
    });
  };

  const onDeleteMain = (row: MenuMain) => {
    showConfirmToast({
      title: "Delete main menu?",
      message: `Delete "${row.mainmenu}" (mmid: ${row.mmid})?`,
      yesLabel: "Delete",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        label: "Reason",
        placeholder: "Enter reason...",
        required: true,
        minLength: 3,
        maxLength: 300,
        rows: 3,
      },
      onYes: async (remarksText) => {
        try {
          setLoading(true);
          await apiDeleteMenuMain(row.mmid, String(remarksText || "").trim());
          toast.success("Deleted.");
          const mod = String(pickedModule?.module_key || "").trim();
          if (mod) await loadMains(mod);
          setPickedMain(null);
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const onEditSub = (row: MenuSub) => {
    showPromptForm({
      title: `Edit Submenu (${row.code})`,
      fields: [
        {
          k: "submenulabel",
          label: "Submenu Label",
          placeholder: "",
          required: true,
        },
        { k: "route", label: "Route", placeholder: "", required: true },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
      ],
      initial: {
        submenulabel: row.submenulabel ?? "",
        route: row.route ?? "",
        seq: String(row.seq ?? 0),
      },
      onYes: async (v) => {
        const mmid = Number(pickedMain?.mmid || row.mmid || 0);
        const code = String(row.code || "").trim();
        await apiUpdateMenuSub(code, {
          submenulabel: String(v.submenulabel || "").trim(),
          route: String(v.route || "").trim(),
          seq: Number(v.seq || 0),
          submenuicon: autoIconPath(mmid, code),
        });
        toast.success("Submenu updated.");
        if (mmid) await loadSubs(mmid);
      },
    });
  };

  const onDeleteSub = (row: MenuSub) => {
    showConfirmToast({
      title: "Delete submenu?",
      message: `Delete "${row.submenulabel}" (${row.code})?`,
      yesLabel: "Delete",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        label: "Reason",
        placeholder: "Enter reason...",
        required: true,
        minLength: 3,
        maxLength: 300,
        rows: 3,
      },
      onYes: async (remarksText) => {
        try {
          setLoading(true);
          await apiDeleteMenuSub(row.code, String(remarksText || "").trim());
          toast.success("Deleted.");
          const mmid = Number(pickedMain?.mmid || 0);
          if (mmid) await loadSubs(mmid);
          setPickedSub(null);
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const onEditAction = (row: MenuAction) => {
    showPromptForm({
      title: `Edit Action (${row.action_key})`,
      fields: [
        {
          k: "action_key",
          label: "Action Key (lowercase)",
          placeholder: "",
          required: true,
        },
        { k: "label", label: "Label", placeholder: "", required: false },
        { k: "seq", label: "Seq", placeholder: "0", required: false },
        {
          k: "active",
          label: "Active (true/false)",
          placeholder: "true",
          required: false,
        },
      ],
      initial: {
        action_key: row.action_key,
        label: row.label ?? "",
        seq: String(row.seq ?? 0),
        active: row.active ? "true" : "false",
      },
      onYes: async (v) => {
        const msCode = String(pickedSub?.code || row.ms_code || "").trim();
        await apiUpdateAction(row.id, {
          ms_code: msCode,
          action_key: toLowerKey(v.action_key),
          label: String(v.label || "").trim() || null,
          seq: Number(v.seq || 0),
          active:
            String(v.active || "")
              .trim()
              .toLowerCase() !== "false",
        });
        toast.success("Action updated.");
        if (msCode) await loadActions(msCode);
      },
    });
  };

  const onDeleteAction = (row: MenuAction) => {
    showConfirmToast({
      title: "Delete action?",
      message: `Delete "${row.action_key}"?`,
      yesLabel: "Delete",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        label: "Reason",
        placeholder: "Enter reason...",
        required: true,
        minLength: 3,
        maxLength: 300,
        rows: 3,
      },
      onYes: async (remarksText) => {
        try {
          setLoading(true);
          await apiDeleteAction(row.id, String(remarksText || "").trim());
          toast.success("Deleted.");
          const msCode = String(pickedSub?.code || "").trim();
          if (msCode) await loadActions(msCode);
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  /* ---------------- table columns ---------------- */

  const mainColumns: RdtColumn<MenuMain>[] = useMemo(
    () => [
      {
        key: "mmid",
        header: "MMID",
        label: "MMID",
        kind: "custom",
        thClassName: "w-[70px]",
        render: (r) => (
          <div className="text-[11px] leading-tight">
            <div className="font-semibold">{r.mmid}</div>
            <div className="text-muted-foreground">Seq: {r.seq ?? 0}</div>
          </div>
        ),
      },
      {
        key: "name",
        header: "Main Menu",
        label: "Main Menu",
        kind: "custom",
        render: (r) => <div className="text-[12px]">{r.mainmenu}</div>,
      },
      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[180px]",
      },
    ],
    [],
  );

  const mainActions: RdtAction<MenuMain>[] = useMemo(
    () => [
      {
        key: "edit",
        label: "Edit",
        icon: Pencil,
        onClick: (r) => onEditMain(r),
      },
      {
        key: "delete",
        label: "Delete",
        icon: Trash2,
        onClick: (r) => onDeleteMain(r),
      },
    ],
    [],
  );

  const subColumns: RdtColumn<MenuSub>[] = useMemo(
    () => [
      {
        key: "code",
        header: "Code",
        label: "Code",
        kind: "twoLine",
        primary: (r) => r.code,
        secondary: [(r) => `Seq: ${r.seq ?? 0}`], 
        thClassName: "w-[240px]",
      },
      {
        key: "label",
        header: "Label / Route",
        label: "Label / Route",
        kind: "twoLine",
        primary: (r) => r.submenulabel,
        secondary: [(r) => r.route],
      },
      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[220px]",
      },
    ],
    [],
  );

  const subActions: RdtAction<MenuSub>[] = useMemo(
    () => [
      {
        key: "edit",
        label: "Edit",
        icon: Pencil,
        onClick: (r) => onEditSub(r),
      },
      {
        key: "delete",
        label: "Delete",
        icon: Trash2,
        onClick: (r) => onDeleteSub(r),
      },
    ],
    [],
  );

  const actColumns: RdtColumn<MenuAction>[] = useMemo(
    () => [
      {
        key: "label",
        header: "Label",
        label: "Label",
        kind: "twoLine",
        primary: (r) => r.label || "—",
        secondary: [
          (r) => `Seq: ${r.seq ?? 0}`,
          (r) => (r.active ? "active" : "inactive"),
        ],
      },
      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[100px]",
      },
    ],
    [],
  );

  const actActions: RdtAction<MenuAction>[] = useMemo(
    () => [
      {
        key: "edit",
        label: "Edit",
        icon: Pencil,
        onClick: (r) => onEditAction(r),
      },
      {
        key: "delete",
        label: "Delete",
        icon: Trash2,
        onClick: (r) => onDeleteAction(r),
      },
    ],
    [],
  );

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col">
      {loading ? <LoaderCentered /> : null}

      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:h-[40px]">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">
              {formMeta.title}
            </h1>
            {formMeta.subtitle ? (
              <p className="text-[11px] md:text-xs text-muted-foreground">
                {formMeta.subtitle}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-12 gap-0">
        {/* Modules */}
        <div className="col-span-12 md:col-span-3 border-r min-h-0 flex flex-col">
          <PanelHeader
            icon={<Layers className="h-4 w-4" />}
            title="Modules"
            q={modQ}
            onQ={setModQ}
            onAdd={onAddModule}
          />

          <div className="flex-1 min-h-0 overflow-auto">
            {(filteredModules || []).map((m) => {
              const active = pickedModule?.module_key === m.module_key;
              return (
                <div
                  key={m.module_key}
                  className={cn(
                    "px-3 py-2 border-b cursor-pointer hover:bg-[hsl(var(--accent))]/10",
                    active ? "bg-[hsl(var(--accent))]/15" : "",
                  )}
                  onClick={() => setPickedModule(m)}
                >
                  {/* ✅ only label */}
                  <div className="text-[12px] font-medium truncate">
                    {m.label}
                  </div>
                </div>
              );
            })}
            {filteredModules.length === 0 ? (
              <div className="p-3 text-[12px] text-muted-foreground">
                No modules.
              </div>
            ) : null}
          </div>
        </div>

        {/* Right */}
        <div className="col-span-12 md:col-span-9 min-h-0 flex flex-col">
          <div className="border-b p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[12px] font-semibold truncate">
                {pickedModule ? `${pickedModule.label}` : "Pick a module"}
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12">
            {/* Main menus */}
            <div className="col-span-12 lg:col-span-4 border-r min-h-0 flex flex-col">
              <PanelHeader
                icon={<ListTree className="h-4 w-4" />}
                title="Main Menus"
                q={mainQ}
                onQ={setMainQ}
                onAdd={onAddMainMenu}
                addDisabled={!pickedModule}
              />
              <div className="flex-1 min-h-0 overflow-auto p-2">
                <Card className="p-0 rounded-none border bg-[hsl(var(--card))]">
                  <div className="h-[60vh]">
                    <ResponsiveDataTable<MenuMain>
                      rows={filteredMains}
                      columns={mainColumns}
                      actions={mainActions}
                      rowKey={(r) => String(r.mmid)}
                      onRowClick={(r) => setPickedMain(r)}
                      rowClassName={(r) =>
                        pickedMain?.mmid === r.mmid
                          ? "bg-[hsl(var(--accent))]/15"
                          : ""
                      }
                      emptyText={
                        pickedModule ? "No main menus." : "Pick module first."
                      }
                    />
                  </div>
                </Card>
              </div>
            </div>

            {/* Submenus + actions */}
            <div className="col-span-12 lg:col-span-8 min-h-0 flex flex-col">
              <div className="border-b p-3">
                <div className="text-[12px] font-semibold truncate">
                  {pickedMain ? `${pickedMain.mainmenu}` : "Pick a main menu"}
                </div>
              </div>

              <div className="border-b">
                <PanelHeader
                  icon={<SquareMousePointer className="h-4 w-4" />}
                  title="Submenus"
                  q={subQ}
                  onQ={setSubQ}
                  onAdd={onAddSubmenu}
                  addDisabled={!pickedMain}
                />
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12">
                {/* Submenus table */}
                <div className="col-span-12 xl:col-span-7 border-r min-h-0 overflow-auto p-2">
                  <Card className="p-0 rounded-none border bg-[hsl(var(--card))]">
                    <div className="h-[54vh]">
                      <ResponsiveDataTable<MenuSub>
                        rows={filteredSubs}
                        columns={subColumns}
                        actions={subActions}
                        rowKey={(r) => r.code}
                        onRowClick={(r) => setPickedSub(r)}
                        rowClassName={(r) =>
                          pickedSub?.code === r.code
                            ? "bg-[hsl(var(--accent))]/15"
                            : ""
                        }
                        emptyText={
                          pickedMain ? "No submenus." : "Pick main menu first."
                        }
                      />
                    </div>
                  </Card>
                </div>

                {/* Actions table */}
                <div className="col-span-12 xl:col-span-5 min-h-0 overflow-auto p-2">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold truncate">
                        {pickedSub
                          ? `Actions: ${pickedSub.code}`
                          : "Pick a submenu"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        className="rounded-none btn-pressable"
                        onClick={onAddAction}
                        disabled={!pickedSub}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add
                      </Button>
                    </div>
                  </div>

                  <Card className="p-0 rounded-none border bg-[hsl(var(--card))]">
                    <div className="h-[54vh]">
                      <ResponsiveDataTable<MenuAction>
                        rows={filteredActions}
                        columns={actColumns}
                        actions={actActions}
                        rowKey={(r) => String(r.id)}
                        emptyText={
                          pickedSub ? "No actions." : "Pick submenu first."
                        }
                      />
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(AuthOptionsMenuPage as any).formMeta = formMeta;

/* ---------------- small UI pieces ---------------- */

function PanelHeader({
  icon,
  title,
  q,
  onQ,
  onAdd,
  addDisabled,
}: {
  icon?: React.ReactNode;
  title: string;
  q: string;
  onQ: (v: string) => void;
  onAdd: () => void;
  addDisabled?: boolean;
}) {
  return (
    <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        {icon ? <span className="text-muted-foreground">{icon}</span> : null}
        <span className="text-[12px] font-semibold truncate">{title}</span>
      </div>

      <div className="flex items-center gap-2 w-[70%] justify-end">
        <div className="w-full">
          <SearchInput
            value={q}
            onChange={onQ}
            placeholder={`Search ${title.toLowerCase()}...`}
          />
        </div>

        <Button
          className="rounded-none btn-pressable px-2"
          variant="outline"
          onClick={onAdd}
          disabled={!!addDisabled}
          title="Add"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function showPromptForm(opts: {
  title: string;
  fields: Array<{
    k: string;
    label: string;
    placeholder?: string;
    required?: boolean;
  }>;
  initial: Record<string, any>;
  onYes: (vals: Record<string, any>) => Promise<void>;
}) {
  const id = `prompt_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  const vals: Record<string, any> = { ...(opts.initial || {}) };

  const Body = () => {
    const [, force] = React.useState(0);

    const set = (k: string, v: any) => {
      vals[k] = v;
      force((x) => x + 1);
    };

    const canSave = () => {
      for (const f of opts.fields) {
        if (f.required && !String(vals[f.k] ?? "").trim()) return false;
      }
      return true;
    };

    const save = async () => {
      if (!canSave()) return toast.error("Fill required fields.");
      try {
        await opts.onYes(vals);
        toast.dismiss(id);
      } catch (e: any) {
        toast.error(e?.message || "Save failed.");
      }
    };

    return (
      <Card className="p-3 rounded-none border bg-[hsl(var(--card))] w-[520px] max-w-[92vw]">
        <div className="text-[13px] font-semibold">{opts.title}</div>

        <div className="mt-2 space-y-2">
          {opts.fields.map((f) => (
            <div key={f.k} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-4 text-[11px] text-muted-foreground">
                {f.label}
                {f.required ? <span className="text-red-600"> *</span> : null}
              </div>
              <div className="col-span-8">
                <Input
                  className="rounded-none"
                  value={String(vals[f.k] ?? "")}
                  placeholder={f.placeholder || ""}
                  onChange={(e) => set(f.k, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 mt-3">
          <Button
            className="rounded-none btn-pressable"
            variant="outline"
            onClick={() => toast.dismiss(id)}
          >
            Cancel
          </Button>
          <Button
            className="rounded-none btn-pressable"
            onClick={save}
            disabled={!canSave()}
          >
            Save
          </Button>
        </div>
      </Card>
    );
  };

  toast(
    <div>
      <Body />
    </div>,
    {
      toastId: id,
      autoClose: false,
      closeOnClick: false,
      draggable: false,
    } as any,
  );
}
