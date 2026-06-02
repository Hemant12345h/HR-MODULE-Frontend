"use client";

import React, { useEffect, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useMenuStore } from "@/store/menu.store";
import type { MenuItem } from "@/config/menuConfig";
import { Search, X, ChevronsDown, ChevronsUp } from "lucide-react";
import SmartAccordion, {
  type SmartAccordionItem,
} from "@/compos/other/SmartAccordion";
import IconButton from "@/compos/other/IconButton";
import type { HelpTreeNode } from "../types";

interface HelpTreeNavProps {
  search: string;
  onSearchChange: (val: string) => void;
  expandedMainKeys: string[];
  onToggleMain: (key: string) => void;
  onExpandAll?: (keys: string[]) => void;
  onCollapseAll?: () => void;
  selectedTopic: HelpTreeNode | null;
  onSelectNode: (node: HelpTreeNode) => void;
  variant: "desktop" | "mobile";
  onCloseMobile?: () => void;
}

export default function HelpTreeNav({
  search,
  onSearchChange,
  expandedMainKeys,
  onToggleMain,
  onExpandAll,
  onCollapseAll,
  selectedTopic,
  onSelectNode,
  variant,
  onCloseMobile,
}: HelpTreeNavProps) {
  const { activeModule, menus, loading, fetchMenus } = useMenuStore();

  useEffect(() => {
    if (!menus || menus.length === 0) {
      fetchMenus().catch((err) => console.error("Help tree menu fetch:", err));
    }
  }, [menus, fetchMenus]);

  const fullTree: HelpTreeNode[] = useMemo(() => {
    if (!menus || menus.length === 0) return [];

    const byMain: Record<string, HelpTreeNode> = {};

    menus.forEach((item: MenuItem) => {
      const m: any = item;

      const mainLabel = String(m.mainmenu || "General").trim();
      const groupLabel = String(m.menu_group || "Other").trim();
      const subLabel = String(
        m.submenulabel || m.label || m.submenu || m.route || "Screen"
      ).trim();

      const menuCode = String(m.id || "").trim();
      const route = m.route
        ? String(m.route).trim().replace(/^\/+/, "")
        : undefined;

      const mainKey = `main:${mainLabel}`;
      const groupKey = `group:${mainLabel}:${groupLabel}`;
      const topicKey =
        menuCode || route || `topic:${mainLabel}:${groupLabel}:${subLabel}`;

      if (!byMain[mainKey]) {
        byMain[mainKey] = {
          key: mainKey,
          label: mainLabel,
          path: [mainLabel],
          type: "main",
          children: [],
        };
      }

      let groupNode = byMain[mainKey].children?.find((x) => x.key === groupKey);

      if (!groupNode) {
        groupNode = {
          key: groupKey,
          label: groupLabel,
          path: [mainLabel, groupLabel],
          type: "group",
          children: [],
        };
        byMain[mainKey].children!.push(groupNode);
      }

      groupNode.children!.push({
        key: topicKey,
        label: subLabel,
        route,
        path: [mainLabel, groupLabel, subLabel],
        type: "topic",
      });
    });

    const mains = Object.values(byMain).sort((a, b) =>
      a.label.localeCompare(b.label)
    );

    mains.forEach((main) => {
      main.children?.sort((a, b) => a.label.localeCompare(b.label));
      main.children?.forEach((group) => {
        group.children?.sort((a, b) => a.label.localeCompare(b.label));
      });
    });

    return mains;
  }, [menus]);

  const filteredTree: HelpTreeNode[] = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return fullTree;

    const result: HelpTreeNode[] = [];

    for (const main of fullTree) {
      const mainMatch = main.label.toLowerCase().includes(term);
      const nextGroups: HelpTreeNode[] = [];

      for (const group of main.children || []) {
        const groupMatch = group.label.toLowerCase().includes(term);

        let nextTopics: HelpTreeNode[] = [];

        if (mainMatch || groupMatch) {
          nextTopics = [...(group.children || [])];
        } else {
          nextTopics = (group.children || []).filter((topic) => {
            const haystack = [topic.key, topic.label, topic.route, ...topic.path]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();

            return haystack.includes(term);
          });
        }

        if (groupMatch || nextTopics.length > 0 || mainMatch) {
          nextGroups.push({
            ...group,
            children: nextTopics,
          });
        }
      }

      if (mainMatch || nextGroups.length > 0) {
        result.push({
          ...main,
          children: nextGroups,
        });
      }
    }

    return result;
  }, [fullTree, search]);

  const isMobile = variant === "mobile";

  const visibleMainKeys = useMemo(
    () => filteredTree.map((x) => x.key),
    [filteredTree]
  );

  const handleExpandAll = useCallback(() => {
    if (visibleMainKeys.length === 0) return;

    if (typeof onExpandAll === "function") {
      onExpandAll(visibleMainKeys);
      return;
    }

    const current = new Set(expandedMainKeys);
    visibleMainKeys.forEach((key) => {
      if (!current.has(key)) onToggleMain(key);
    });
  }, [visibleMainKeys, onExpandAll, expandedMainKeys, onToggleMain]);

  const handleCollapseAll = useCallback(() => {
    if (typeof onCollapseAll === "function") {
      onCollapseAll();
      return;
    }

    const visible = new Set(visibleMainKeys);
    expandedMainKeys.forEach((key) => {
      if (visible.has(key)) onToggleMain(key);
    });
  }, [onCollapseAll, visibleMainKeys, expandedMainKeys, onToggleMain]);

  const accordionItems: SmartAccordionItem[] = useMemo(() => {
    return filteredTree.map((main) => ({
      id: main.key,
      header: (
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[11px] truncate">{main.label}</span>
          <span className="text-[10px] text-muted-foreground">
            {main.children?.reduce(
              (acc, g) => acc + (g.children?.length || 0),
              0
            ) || 0}
          </span>
        </div>
      ),
      content: (
        <div className="space-y-3">
          {(main.children || []).map((group) => (
            <div key={group.key} className="space-y-1">
              <div className="text-[11px] font-semibold text-foreground">
                {group.label}
              </div>

              <div className="border-l border-[hsl(var(--border))] ml-1">
                {(group.children || []).map((topic) => {
                  const active =
                    selectedTopic?.key === topic.key ||
                    selectedTopic?.route === topic.route;

                  return (
                    <button
                      key={topic.key}
                      type="button"
                      className={cn(
                        "w-full text-left px-2 py-1.5 text-[11px] cursor-pointer transition-colors",
                        active
                          ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]"
                          : "bg-transparent hover:bg-[hsl(var(--muted))]"
                      )}
                      onClick={() => onSelectNode(topic)}
                    >
                      <div>{topic.label}</div>
                      <div className="text-[10px] opacity-70">{topic.key}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ),
    }));
  }, [filteredTree, selectedTopic, onSelectNode]);

  return (
    <div className="flex flex-col w-full h-full">
      <div className="border-b px-3 py-2 flex items-center justify-between">
        <p className="text-[11px] text-muted-foreground">
          Module: <span className="font-medium uppercase">{activeModule}</span>
        </p>

        {isMobile && onCloseMobile && (
          <button
            type="button"
            className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
            onClick={onCloseMobile}
          >
            <X className="w-3 h-3" /> Close
          </button>
        )}
      </div>

      <div className="border-b px-3 py-2 flex items-center gap-2">
        <Search className="w-4 h-4 text-muted-foreground shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search modules, groups, screens..."
          className="bg-transparent outline-none text-xs w-full min-w-0"
        />

        <IconButton
          title="Expand all"
          onClick={handleExpandAll}
          className="shrink-0"
        >
          <ChevronsDown className="w-4 h-4" />
        </IconButton>

        <IconButton
          title="Collapse all"
          onClick={handleCollapseAll}
          className="shrink-0"
        >
          <ChevronsUp className="w-4 h-4" />
        </IconButton>
      </div>

      <div className="flex-1 overflow-auto text-xs">
        {loading && (
          <p className="text-muted-foreground text-center text-[11px] px-3 py-2">
            Loading menu...
          </p>
        )}

        {!loading && filteredTree.length === 0 && (
          <p className="text-muted-foreground text-[11px] px-3 py-2">
            No menu items found.
          </p>
        )}

        {!loading && filteredTree.length > 0 && (
          <SmartAccordion
            items={accordionItems}
            mode="multiple"
            openIds={expandedMainKeys}
            onOpenChange={(ids) => {
              const current = new Set(expandedMainKeys);
              const next = new Set(ids);

              filteredTree.forEach((main) => {
                const wasOpen = current.has(main.key);
                const isOpen = next.has(main.key);
                if (wasOpen !== isOpen) onToggleMain(main.key);
              });
            }}
            className="border-0 bg-transparent"
            itemClassName="border border-[hsl(var(--border))]"
            headerClassName="px-2 py-2"
            contentClassName="px-2 py-2"
            noDividers
          />
        )}
      </div>
    </div>
  );
}