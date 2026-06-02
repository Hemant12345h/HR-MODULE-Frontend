// src/views/org/superadmin/roleauth/roleauth.utils.ts
import type { RoleOption } from "./roleauth.types";

export type ActionDef = { label: string; key: string };

export function toActionKey(label: string): string {
  return label
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function parseActions(labels: string): ActionDef[] {
  const parts = (labels || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const out: ActionDef[] = [];
  for (const label of parts) {
    const key = toActionKey(label);
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ label, key });
  }
  return out;
}

export type Grouped = {
  module_name: string;
  mainmenu: string;
  menu_group: string;
  items: RoleOption[];
};

export function groupOptions(options: RoleOption[]): Grouped[] {
  const map = new Map<string, Grouped>();

  for (const o of options) {
    const k = `${o.module_name}__${o.mainmenu}__${o.menu_group || ""}`;
    let g = map.get(k);
    if (!g) {
      g = {
        module_name: o.module_name,
        mainmenu: o.mainmenu,
        menu_group: o.menu_group || "",
        items: [],
      };
      map.set(k, g);
    }
    g.items.push(o);
  }

  return Array.from(map.values()).sort((a, b) => {
    const aa = `${a.module_name} ${a.mainmenu} ${a.menu_group}`.toLowerCase();
    const bb = `${b.module_name} ${b.mainmenu} ${b.menu_group}`.toLowerCase();
    return aa.localeCompare(bb);
  });
}