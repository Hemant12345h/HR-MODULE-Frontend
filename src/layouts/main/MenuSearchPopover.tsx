// src/layouts/main/MenuSearchPopover.tsx
"use client";

import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, CornerDownRight } from "lucide-react";

import SearchInput from "@/compos/other/SearchInput";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useMenuStore } from "@/store/menu.store";
import type { MenuItem } from "@/config/menuConfig";

type GroupedMenus = Record<string, Record<string, MenuItem[]>>;

function safeRoute(route?: string) {
  const v = String(route || "").trim();
  if (!v) return "/";
  return v.startsWith("/") ? v : `/${v}`;
}

function buildGroupedMenus(menus: MenuItem[]): GroupedMenus {
  const acc: GroupedMenus = {};

  menus.forEach((m) => {
    const main = String(m.mainmenu || "Others").trim();
    const group = String(m.menu_group || "Others").trim();

    if (!acc[main]) acc[main] = {};
    if (!acc[main][group]) acc[main][group] = [];
    acc[main][group].push(m);
  });

  return acc;
}

function matchesMenu(menu: MenuItem, q: string) {
  const query = q.trim().toLowerCase();
  if (!query) return true;

  const label = String(menu.submenulabel || "").toLowerCase();
  const id = String(menu.id || "").toLowerCase();

  return label.includes(query) || id.includes(query);
}

export default function MenuSearchPopover() {
  const navigate = useNavigate();
  const { menus, loading } = useMenuStore();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const grouped = useMemo(() => buildGroupedMenus(menus || []), [menus]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return grouped;

    const acc: GroupedMenus = {};

    Object.entries(grouped).forEach(([main, groups]) => {
      Object.entries(groups).forEach(([group, items]) => {
        const hit = items.filter((item) => matchesMenu(item, q));
        if (!hit.length) return;

        if (!acc[main]) acc[main] = {};
        acc[main][group] = hit;
      });
    });

    return acc;
  }, [grouped, query]);

  const resultCount = useMemo(() => {
    return Object.values(filtered).reduce((sum, groups) => {
      return (
        sum +
        Object.values(groups).reduce((a, items) => a + items.length, 0)
      );
    }, 0);
  }, [filtered]);

  const handleOpenPage = (item: MenuItem) => {
    navigate(safeRoute(item.route));
    setOpen(false);
    setQuery("");
  };

  return (
    <TooltipProvider delayDuration={100}>
      <Popover open={open} onOpenChange={setOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 px-2 text-[11px]"
                >
                  <Search className="h-4 w-4" />
                  <span>Menu</span>
                </Button>
              </PopoverTrigger>
            </div>
          </TooltipTrigger>
          <TooltipContent side="top" className="text-xs">
            Menu Search
          </TooltipContent>
        </Tooltip>

        <PopoverContent
          align="start"
          side="top"
          className="w-[420px] h-[460px] p-0 overflow-hidden"
        >
          <div className="border-b px-3 py-3 bg-background">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search menu by label or ID"
              className="w-full h-8"
            />
            <div className="mt-2 text-[11px] text-muted-foreground">
              {loading
                ? "Loading menus..."
                : query.trim()
                  ? `${resultCount} result(s)`
                  : "Search menu by label or ID."}
            </div>
          </div>

          <div className="h-[calc(460px-73px)] overflow-auto px-3 py-3">
            {!loading && !menus.length && (
              <div className="text-xs text-muted-foreground">
                No menus loaded.
              </div>
            )}


            {!loading && !!query.trim() && resultCount === 0 && (
              <div className="text-xs text-muted-foreground">
                No matching menu found.
              </div>
            )}

            {!!query.trim() &&
              Object.entries(filtered).map(([main, groups]) => (
                <div key={main} className="mb-3 last:mb-0">
                  <div className="sticky top-0 z-20 rounded-md bg-muted px-2 py-1 text-[12px] font-semibold border">
                    {main}
                  </div>

                  <div className="mt-2 space-y-2">
                    {Object.entries(groups).map(([group, items]) => (
                      <div key={group} className="pl-3">
                        <div className="sticky top-[32px] z-10 rounded-md bg-background/95 backdrop-blur px-1 py-1 text-[11px] font-medium text-primary border-b">
                          <CornerDownRight className="mr-1 inline h-3.5 w-3.5" />
                          {group}
                        </div>

                        <div className="mt-1 space-y-1 pl-5">
                          {items.map((item) => (
                            <button
                              key={`${group}-${item.id}-${item.route}`}
                              type="button"
                              onClick={() => handleOpenPage(item)}
                              className="block w-full rounded-md border px-2 py-1.5 text-left hover:bg-muted"
                              title={`${item.submenulabel} (${item.id})`}
                            >
                              <div className="text-[12px] font-medium leading-4">
                                {item.submenulabel}
                              </div>
                              <div className="text-[10px] text-muted-foreground">
                                {item.id}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </PopoverContent>
      </Popover>
    </TooltipProvider>
  );
}