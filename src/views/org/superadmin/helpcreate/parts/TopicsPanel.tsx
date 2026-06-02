// src/views/org/superadmin/helpcontent/parts/TopicsPanel.tsx

"use client";

import React, { useCallback, useMemo } from "react";
import SearchInput from "@/compos/other/SearchInput";
import SmartAccordion, {
  type SmartAccordionItem,
} from "@/compos/other/SmartAccordion";
import IconButton from "@/compos/other/IconButton";
import { ChevronsDown, ChevronsUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HelpTopicRow } from "../types";

type TopicTreeNode = {
  key: string;
  label: string;
  type: "main" | "group" | "topic";
  menu_code?: string;
  route?: string | null;
  children?: TopicTreeNode[];
};

export default function TopicsPanel({
  loading,
  rows,
  activeMenuCode,
  onSelect,
  search,
  onSearch,
  activeModuleKey,
  onModuleChange,
  expandedMainKeys,
  onToggleMain,
  onExpandAll,
  onCollapseAll,
}: {
  loading?: boolean;
  rows: HelpTopicRow[];
  activeMenuCode: string;
  onSelect: (menu_code: string) => void;
  search: string;
  onSearch: (v: string) => void;
  activeModuleKey: string;
  onModuleChange: (v: string) => void;
  expandedMainKeys: string[];
  onToggleMain: (key: string) => void;
  onExpandAll?: (keys: string[]) => void;
  onCollapseAll?: () => void;
}) {
  const moduleOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of rows || []) {
      const k = String((r as any).module_key || "").trim();
      const label = String((r as any).module_label || k || "Other").trim();
      if (!k) continue;
      if (!map.has(k)) map.set(k, label);
    }
    return Array.from(map.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [rows]);

  const moduleFiltered = useMemo(() => {
    const mk = String(activeModuleKey || "").trim();
    if (!mk) return [];
    return (rows || []).filter(
      (r) => String((r as any).module_key || "").trim() === mk,
    );
  }, [rows, activeModuleKey]);

  const fullTree = useMemo((): TopicTreeNode[] => {
    const byMain: Record<string, TopicTreeNode> = {};

    for (const r of moduleFiltered || []) {
      const mainLabel =
        String((r as any).main_menu || "General").trim() || "General";
      const groupLabel =
        String((r as any).menu_group || "Other").trim() || "Other";
      const topicLabel =
        String(
          (r as any).topic_label ||
            (r as any).submenulabel ||
            r.menu_code ||
            "Topic",
        ).trim() || "Topic";
      const route = String((r as any).route || "").trim() || null;
      const menuCode = String(r.menu_code || "").trim();

      const mainKey = `main:${mainLabel}`;
      const groupKey = `group:${mainLabel}:${groupLabel}`;
      const topicKey = `topic:${menuCode}`;

      if (!byMain[mainKey]) {
        byMain[mainKey] = {
          key: mainKey,
          label: mainLabel,
          type: "main",
          children: [],
        };
      }

      let groupNode = byMain[mainKey].children?.find((x) => x.key === groupKey);
      if (!groupNode) {
        groupNode = {
          key: groupKey,
          label: groupLabel,
          type: "group",
          children: [],
        };
        byMain[mainKey].children!.push(groupNode);
      }

      groupNode.children!.push({
        key: topicKey,
        label: topicLabel,
        type: "topic",
        menu_code: menuCode,
        route,
      });
    }

    const mains = Object.values(byMain).sort((a, b) =>
      a.label.localeCompare(b.label),
    );

    mains.forEach((main) => {
      main.children?.sort((a, b) => a.label.localeCompare(b.label));
      main.children?.forEach((group) => {
        group.children?.sort((a, b) => a.label.localeCompare(b.label));
      });
    });

    return mains;
  }, [moduleFiltered]);

  const filteredTree = useMemo((): TopicTreeNode[] => {
    const term = String(search || "")
      .trim()
      .toLowerCase();
    if (!term) return fullTree;

    const result: TopicTreeNode[] = [];

    for (const main of fullTree) {
      const mainMatch = main.label.toLowerCase().includes(term);
      const nextGroups: TopicTreeNode[] = [];

      for (const group of main.children || []) {
        const groupMatch = group.label.toLowerCase().includes(term);

        let nextTopics: TopicTreeNode[] = [];
        if (mainMatch || groupMatch) {
          nextTopics = [...(group.children || [])];
        } else {
          nextTopics = (group.children || []).filter((topic) => {
            const hay = [
              topic.label,
              topic.menu_code,
              topic.route,
              main.label,
              group.label,
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            return hay.includes(term);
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

  const visibleMainKeys = useMemo(
    () => filteredTree.map((x) => x.key),
    [filteredTree],
  );

  const handleExpandAll = useCallback(() => {
    if (!visibleMainKeys.length) return;
    if (onExpandAll) return onExpandAll(visibleMainKeys);

    const cur = new Set(expandedMainKeys);
    visibleMainKeys.forEach((k) => {
      if (!cur.has(k)) onToggleMain(k);
    });
  }, [visibleMainKeys, onExpandAll, expandedMainKeys, onToggleMain]);

  const handleCollapseAll = useCallback(() => {
    if (onCollapseAll) return onCollapseAll();

    const visible = new Set(visibleMainKeys);
    expandedMainKeys.forEach((k) => {
      if (visible.has(k)) onToggleMain(k);
    });
  }, [onCollapseAll, visibleMainKeys, expandedMainKeys, onToggleMain]);

  const accordionItems = useMemo((): SmartAccordionItem[] => {
    return filteredTree.map((main) => ({
      id: main.key,
      header: (
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[11px] truncate">{main.label}</span>
          <span className="text-[10px] text-muted-foreground">
            {main.children?.reduce(
              (acc, g) => acc + (g.children?.length || 0),
              0,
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
                    String(activeMenuCode) === String(topic.menu_code || "");
                  return (
                    <button
                      key={topic.key}
                      type="button"
                      className={cn(
                        "w-full text-left px-2 py-1.5 text-[11px] cursor-pointer transition-colors",
                        active
                          ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]"
                          : "bg-transparent hover:bg-[hsl(var(--muted))]",
                      )}
                      onClick={() => {
                        if (topic.menu_code) onSelect(topic.menu_code);
                      }}
                    >
                      <div className="truncate">{topic.label}</div>
                      {topic.menu_code ? (
                        <div className="text-[10px] opacity-70 truncate">
                          {topic.menu_code}
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ),
    }));
  }, [filteredTree, activeMenuCode, onSelect]);

  return (
    <div className="w-full h-full flex flex-col min-w-0">
      <div className="border-b bg-[hsl(var(--card))] px-2 py-2 flex items-center gap-2">
        <div className="text-[12px] font-semibold">Module</div>

        <select
          className="ml-auto h-8 border px-2 text-[12px] bg-background rounded-none min-w-[160px] max-w-[220px]"
          value={activeModuleKey}
          onChange={(e) => onModuleChange(e.target.value)}
          disabled={!moduleOptions.length}
        >
          {moduleOptions.map((x) => (
            <option key={x.value} value={x.value}>
              {x.label}
            </option>
          ))}
        </select>
      </div>

      <div className="border-b bg-[hsl(var(--card))] px-2 py-2 flex items-center gap-2">
        <SearchInput
          value={search}
          onChange={onSearch}
          placeholder="Search menus, groups, screens..."
          className="flex-1"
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

      <div className="flex-1 overflow-auto text-xs p-2">
        {loading ? (
          <div className="p-3 text-[12px] text-muted-foreground">
            Loading topics...
          </div>
        ) : !moduleOptions.length ? (
          <div className="p-3 text-[12px] text-muted-foreground">
            No modules found.
          </div>
        ) : !activeModuleKey ? (
          <div className="p-3 text-[12px] text-muted-foreground">
            Select module.
          </div>
        ) : filteredTree.length === 0 ? (
          <div className="p-3 text-[12px] text-muted-foreground">
            No topics found.
          </div>
        ) : (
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
