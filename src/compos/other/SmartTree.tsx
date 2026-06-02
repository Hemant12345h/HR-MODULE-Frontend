// erp-frontend/src/compos/other/SmartTree.tsx
"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState, Fragment } from "react";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import SearchInput from "@/compos/other/SearchInput";
import IconButton from "@/compos/other/IconButton";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

/* ================= TYPES ================= */

export type TreeNode = {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: TreeNode[];
  nodeType?: string;
  editable?: boolean;
  editIcon?: ReactNode;
  editTip?: string;
  breadcrumbLabel?: string;
};

type Props = {
  data: TreeNode[];
  onSelect?: (node: TreeNode) => void;
  onEdit?: (node: TreeNode) => void;
  indent?: number;
  className?: string;

  showSearch?: boolean;
  searchPlaceholder?: string;

  /**
   * When true: selecting parent nodes is allowed (keeps old behavior).
   * When false: only leaf nodes become "selected" (parents still expand/collapse).
   */
  selectParents?: boolean;

  selectedId?: string;

  /** ✅ NEW */
  disabled?: boolean;
};

/* ================= SEARCH HELPERS ================= */

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;

  const safe = escapeRegExp(q);
  const regex = new RegExp(`(${safe})`, "ig");
  const parts = text.split(regex);
  const qLower = q.toLowerCase();

  return parts.map((part, i) =>
    part.toLowerCase() === qLower ? (
      <span key={i} className="bg-yellow-200 text-black">
        {part}
      </span>
    ) : (
      part
    )
  );
}

function filterTree(nodes: TreeNode[], query: string): TreeNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return nodes;

  const walk = (n: TreeNode): TreeNode | null => {
    const selfMatch = n.label.toLowerCase().includes(q);
    const kids = n.children?.map(walk).filter(Boolean) as TreeNode[] | undefined;

    if (selfMatch || (kids && kids.length)) return { ...n, children: kids };
    return null;
  };

  return nodes.map(walk).filter(Boolean) as TreeNode[];
}

/* ================= ROW ================= */

function Row({
  node,
  depth,
  indent,
  onSelect,
  onEdit,
  selectedId,
  setSelectedId,
  openMap,
  setOpenMap,
  searchQuery,
  selectParents,
  disabled,
}: {
  node: TreeNode;
  depth: number;
  indent: number;
  onSelect?: (n: TreeNode) => void;
  onEdit?: (n: TreeNode) => void;
  selectedId?: string;
  setSelectedId: (id: string) => void;
  openMap: Record<string, boolean>;
  setOpenMap: (id: string, open: boolean) => void;
  searchQuery: string;
  selectParents: boolean;
  disabled: boolean;
}) {
  const hasChildren = !!node.children?.length;
  const open = openMap[node.id] ?? false;

  return (
    <Fragment>
      <div
        className={cn(
          "group flex items-center justify-between min-h-[28px] py-1 text-sm rounded-sm",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
          !disabled && "hover:bg-muted/50 active:translate-x-[1px] active:translate-y-[1px]",
          selectedId === node.id ? "text-primary font-medium" : "text-foreground"
        )}
        style={{ paddingLeft: depth * indent }}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;

          // ✅ NEW BEHAVIOR (safe):
          // - Parents: expand/collapse only, do NOT become selected unless selectParents=true
          // - Leaves: always selectable
          const canSelect = !hasChildren || selectParents;
          if (canSelect) setSelectedId(node.id);

          if (hasChildren) setOpenMap(node.id, !open);

          if (!hasChildren || selectParents) onSelect?.(node);
        }}
      >
        {hasChildren ? (
          <ChevronRight
            className={cn("mr-1 h-4 w-4 transition-transform", open && "rotate-90")}
          />
        ) : (
          <span className="w-4 mr-1" />
        )}

        <div className="flex items-center gap-1 flex-1 min-w-0">
          {node.icon && <span>{node.icon}</span>}
          <span className="truncate">{highlight(node.label, searchQuery)}</span>
        </div>

        {node.editable && onEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                disabled={disabled}
                className={cn(
                  "opacity-0 group-hover:opacity-100 transition-opacity",
                  "border p-1",
                  "hover:bg-[hsl(var(--primary))] hover:text-white",
                  "w-6 h-6 flex items-center justify-center",
                  disabled &&
                    "opacity-30 cursor-not-allowed hover:bg-transparent hover:text-inherit"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  if (disabled) return;
                  onEdit(node);
                }}
              >
                {node.editIcon ?? "✎"}
              </button>
            </TooltipTrigger>
            {node.editTip && <TooltipContent>{node.editTip}</TooltipContent>}
          </Tooltip>
        )}
      </div>

      {hasChildren && open && (
        <div>
          {node.children!.map((child) => (
            <Row
              key={child.id}
              node={child}
              depth={depth + 1}
              indent={indent}
              onSelect={onSelect}
              onEdit={onEdit}
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              openMap={openMap}
              setOpenMap={setOpenMap}
              searchQuery={searchQuery}
              selectParents={selectParents}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </Fragment>
  );
}

/* ================= SMART TREE ================= */

export default function SmartTree({
  data,
  onSelect,
  onEdit,
  indent = 10,
  className,
  showSearch = true,
  searchPlaceholder = "Search…",
  selectParents = false,
  selectedId: selectedIdProp,
  disabled = false,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | undefined>(selectedIdProp);
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");

  const viewData = useMemo(() => filterTree(data, searchQuery), [data, searchQuery]);

  useEffect(() => {
    if (selectedIdProp !== undefined) setSelectedId(selectedIdProp);
  }, [selectedIdProp]);

  useEffect(() => {
    localStorage.setItem("treeOpenMap", JSON.stringify(openMap));
  }, [openMap]);

  useEffect(() => {
    const saved = localStorage.getItem("treeOpenMap");
    if (saved) {
      try {
        setOpenMap(JSON.parse(saved));
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) return;

    const all: Record<string, boolean> = {};
    const walk = (nodes: TreeNode[]) => {
      nodes.forEach((n) => {
        if (n.children?.length) {
          all[n.id] = true;
          walk(n.children);
        }
      });
    };

    walk(viewData);
    setOpenMap(all);
  }, [searchQuery, viewData]);

  const collapseAll = () => setOpenMap({});
  const expandAll = () => {
    const all: Record<string, boolean> = {};
    const walk = (nodes: TreeNode[]) => {
      nodes.forEach((n) => {
        if (n.children?.length) {
          all[n.id] = true;
          walk(n.children);
        }
      });
    };
    walk(viewData);
    setOpenMap(all);
  };

  return (
    <div className={cn("h-full flex flex-col select-none", className)}>
      {showSearch && (
        <div
          className={cn(
            "border-b pb-2 px-2 flex items-center gap-2",
            disabled && "opacity-60 pointer-events-none"
          )}
        >
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={searchPlaceholder}
            className="flex-1"
          />

          <IconButton title="Collapse all" onClick={collapseAll}>
            <ChevronsDownUp className="h-4 w-4" />
          </IconButton>

          <IconButton title="Expand all" onClick={expandAll}>
            <ChevronsUpDown className="h-4 w-4" />
          </IconButton>
        </div>
      )}

      <div className={cn("flex-1 px-2 py-2 overflow-auto", disabled && "pointer-events-none")}>
        {viewData.map((node) => (
          <Row
            key={node.id}
            node={node}
            depth={0}
            indent={indent}
            onSelect={onSelect}
            onEdit={onEdit}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            openMap={openMap}
            setOpenMap={(id, open) => setOpenMap((p) => ({ ...p, [id]: open }))}
            searchQuery={searchQuery}
            selectParents={selectParents}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  );
}
