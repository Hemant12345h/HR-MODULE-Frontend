// src/layouts/main/menu.utils.ts
import type { MenuItem } from "@/config/menuConfig";

export function groupMenusByMain(menus: MenuItem[]) {
  const acc: Record<string, Record<string, MenuItem[]>> = {};

  menus.forEach((m) => {
    if (!acc[m.mainmenu]) acc[m.mainmenu] = {};
    const grp = m.menu_group || "Others";
    if (!acc[m.mainmenu][grp]) acc[m.mainmenu][grp] = [];
    acc[m.mainmenu][grp].push(m);
  });

  return acc;
}