// src/compos/other/AnimatedFlow.tsx
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import IconButton from "@/compos/other/IconButton";
import SearchInput from "@/compos/other/SearchInput";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCcw,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

export type OrgNode = {
  id: string;
  name: string;
  title: string;
  imageUrl?: string;
  dept?: string;
  location?: string;
  email?: string;
  reports?: OrgNode[];
};

type LayoutNode = {
  id: string;
  node: OrgNode;
  depth: number;
  x: number;
  y: number;
  parentId?: string;
  childIds: string[];
};

type Rect = { x: number; y: number; w: number; h: number };

const FILES_BASE_URL =
  import.meta.env.VITE_FILES_BASE_URL?.toString().trim() || "";

function fileUrl(p?: string) {
  if (!p) return "";
  if (
    /^https?:\/\//i.test(p) ||
    /^\/\//.test(p) ||
    p.startsWith("data:") ||
    p.startsWith("blob:")
  ) {
    return p;
  }
  if (!FILES_BASE_URL) return p;

  const base = FILES_BASE_URL.replace(/\/+$/, "");
  const path = p.replace(/^\/+/, "");
  return `${base}/${path}`;
}

function walk(
  node: OrgNode,
  fn: (n: OrgNode, parent?: OrgNode) => void,
  parent?: OrgNode,
) {
  fn(node, parent);
  node.reports?.forEach((c) => walk(c, fn, node));
}

function buildIndex(root: OrgNode) {
  const parentOf = new Map<string, string | undefined>();
  const childrenOf = new Map<string, string[]>();
  walk(root, (n, p) => {
    parentOf.set(n.id, p?.id);
    childrenOf.set(
      n.id,
      (n.reports ?? []).map((c) => c.id),
    );
  });
  return { parentOf, childrenOf };
}

function computeLayout(
  root: OrgNode,
  collapsed: Set<string>,
  nodeW: number,
  nodeH: number,
  levelGap: number,
  siblingGap: number,
) {
  type VNode = { id: string; node: OrgNode; children: VNode[] };

  const buildVisible = (n: OrgNode): VNode => ({
    id: n.id,
    node: n,
    children: collapsed.has(n.id) ? [] : (n.reports ?? []).map(buildVisible),
  });

  const vroot = buildVisible(root);

  let leafIndex = 0;
  const xMap = new Map<string, number>();
  const depthMap = new Map<string, number>();
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string | undefined>();

  const firstPass = (vn: VNode, depth: number, parentId?: string) => {
    depthMap.set(vn.id, depth);
    parentMap.set(vn.id, parentId);
    childrenMap.set(
      vn.id,
      vn.children.map((c) => c.id),
    );

    if (vn.children.length === 0) {
      xMap.set(vn.id, leafIndex);
      leafIndex += 1;
      return;
    }

    vn.children.forEach((c) => firstPass(c, depth + 1, vn.id));
    const xs = vn.children.map((c) => xMap.get(c.id) ?? 0);
    xMap.set(vn.id, (Math.min(...xs) + Math.max(...xs)) / 2);
  };

  firstPass(vroot, 0, undefined);

  const visibleIds = new Set<string>();
  const collectVisible = (vn: VNode) => {
    visibleIds.add(vn.id);
    vn.children.forEach(collectVisible);
  };
  collectVisible(vroot);

  const layout: LayoutNode[] = [];
  walk(root, (n) => {
    if (!visibleIds.has(n.id)) return;

    const depth = depthMap.get(n.id) ?? 0;
    const xUnits = xMap.get(n.id) ?? 0;

    const x = xUnits * (nodeW + siblingGap);
    const y = depth * (nodeH + levelGap);

    layout.push({
      id: n.id,
      node: n,
      depth,
      x,
      y,
      parentId: parentMap.get(n.id),
      childIds: childrenMap.get(n.id) ?? [],
    });
  });

  const minX = Math.min(...layout.map((n) => n.x));
  layout.forEach((n) => (n.x -= minX));

  const maxX = Math.max(...layout.map((n) => n.x));
  const maxY = Math.max(...layout.map((n) => n.y));

  return { layout, width: maxX + nodeW, height: maxY + nodeH };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export type AnimatedFlowRenderArgs = {
  nodeId: string;
  close: () => void;
};

type AnimatedFlowProps = {
  data: OrgNode;
  className?: string;
  nodeWidth?: number;
  nodeHeight?: number;
  levelGap?: number;
  siblingGap?: number;

  fitMinScale?: number;
  fitMaxScale?: number;

  animOn?: boolean;
  chartHoldSec?: number;
  panelHoldSec?: number;

  tourIds?: string[];
  renderContent: (args: AnimatedFlowRenderArgs) => React.ReactNode;
  onNodeChange?: (nodeId: string) => void;
};

export default function AnimatedFlow({
  data,
  className,
  nodeWidth = 280,
  nodeHeight = 88,
  levelGap = 64,
  siblingGap = 48,

  fitMinScale = 0.25,
  fitMaxScale = 1,

  animOn = true,
  chartHoldSec = 3,
  panelHoldSec = 6,

  tourIds,
  renderContent,
  onNodeChange,
}: AnimatedFlowProps) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);

  // flow state
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = React.useState<string>(data.id);
  const [query, setQuery] = React.useState("");

  // pan/zoom
  const [scale, setScale] = React.useState(1);
  const [tx, setTx] = React.useState(0);
  const [ty, setTy] = React.useState(0);

  // keep latest values for native wheel handler
  const scaleRef = React.useRef(scale);
  const txRef = React.useRef(tx);
  const tyRef = React.useRef(ty);
  React.useEffect(() => void (scaleRef.current = scale), [scale]);
  React.useEffect(() => void (txRef.current = tx), [tx]);
  React.useEffect(() => void (tyRef.current = ty), [ty]);

  // overlay
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [panelRect, setPanelRect] = React.useState<Rect | null>(null);
  const [panelToFull, setPanelToFull] = React.useState(false);

  // stable loop refs
  const idxRef = React.useRef(0);
  const timersRef = React.useRef<number[]>([]);
  const runningRef = React.useRef(false);
  const tourListRef = React.useRef<string[]>([]);

  const index = React.useMemo(() => buildIndex(data), [data]);

  const { layout, width, height } = React.useMemo(
    () =>
      computeLayout(
        data,
        collapsed,
        nodeWidth,
        nodeHeight,
        levelGap,
        siblingGap,
      ),
    [data, collapsed, nodeWidth, nodeHeight, levelGap, siblingGap],
  );

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return new Set<string>();
    const ids = new Set<string>();
    walk(data, (n) => {
      const hay =
        `${n.name} ${n.title} ${n.dept ?? ""} ${n.location ?? ""}`.toLowerCase();
      if (hay.includes(q)) ids.add(n.id);
    });
    return ids;
  }, [data, query]);

  const ensureVisible = React.useCallback(
    (id: string) => {
      let cur = index.parentOf.get(id);
      if (!cur) return;
      setCollapsed((prev) => {
        const next = new Set(prev);
        while (cur) {
          next.delete(cur);
          cur = index.parentOf.get(cur);
        }
        return next;
      });
    },
    [index.parentOf],
  );

  const fitToScreen = React.useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const pad = 24;
    const vw = vp.clientWidth - pad * 2;
    const vh = vp.clientHeight - pad * 2;
    if (vw <= 0 || vh <= 0) return;

    const s = clamp(Math.min(vw / width, vh / height), fitMinScale, fitMaxScale);
    setScale(s);

    const cx = (vw - width * s) / 2 + pad;
    const cy = (vh - height * s) / 2 + pad;
    setTx(cx);
    setTy(cy);
  }, [width, height, fitMinScale, fitMaxScale]);

  React.useEffect(() => {
    fitToScreen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const resetView = () => fitToScreen();
  const zoomIn = () => setScale((s) => clamp(s * 1.15, 0.25, 2.5));
  const zoomOut = () => setScale((s) => clamp(s / 1.15, 0.25, 2.5));

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ✅ Native wheel listener (passive:false) so preventDefault works
  // ✅ But ignore wheel inside the overlay panel so normal scrolling works there
  React.useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const handler = (e: WheelEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("[data-flow-panel='true']")) return;

      e.preventDefault();

      const delta = -e.deltaY;
      const factor = delta > 0 ? 1.08 : 1 / 1.08;

      const scaleNow = scaleRef.current;
      const txNow = txRef.current;
      const tyNow = tyRef.current;

      const nextScale = clamp(scaleNow * factor, 0.25, 2.5);

      const rect = vp.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const cx = (px - txNow) / scaleNow;
      const cy = (py - tyNow) / scaleNow;

      setScale(nextScale);
      setTx(px - cx * nextScale);
      setTy(py - cy * nextScale);
    };

    vp.addEventListener("wheel", handler, { passive: false });
    return () => vp.removeEventListener("wheel", handler);
  }, []);

  const dragRef = React.useRef<{
    x: number;
    y: number;
    tx: number;
    ty: number;
    active: boolean;
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = e.target as HTMLElement;

    // ✅ allow interactions inside overlay panel (scroll/text select/click)
    if (el.closest("[data-flow-panel='true']")) return;

    if (el.closest("[data-flow-node='true']")) return;
    if (el.closest("button,a,input,textarea,[data-nopan='true']")) return;
    if (e.button !== 0) return;

    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, tx, ty, active: true };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current?.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setTx(dragRef.current.tx + dx);
    setTy(dragRef.current.ty + dy);
  };

  const onPointerUp = () => {
    if (dragRef.current) dragRef.current.active = false;
  };

  const doSearch = (val: string) => {
    const q = val.trim().toLowerCase();
    if (!q) return;

    let first: OrgNode | undefined;
    walk(data, (n) => {
      if (first) return;
      const hay =
        `${n.name} ${n.title} ${n.dept ?? ""} ${n.location ?? ""}`.toLowerCase();
      if (hay.includes(q)) first = n;
    });

    if (!first) return;
    ensureVisible(first.id);
    setSelectedId(first.id);
    onNodeChange?.(first.id);
  };

  const renderEdges = () => {
    const edges: Array<{ from: LayoutNode; to: LayoutNode }> = [];
    const byId = new Map(layout.map((n) => [n.id, n]));
    for (const n of layout) {
      n.childIds.forEach((cid) => {
        const child = byId.get(cid);
        if (child) edges.push({ from: n, to: child });
      });
    }

    return (
      <svg
        width={width}
        height={height}
        className="absolute left-0 top-0 pointer-events-none"
      >
        {edges.map(({ from, to }) => {
          const x1 = from.x + nodeWidth / 2;
          const y1 = from.y + nodeHeight;
          const x2 = to.x + nodeWidth / 2;
          const y2 = to.y;
          const midY = y1 + (y2 - y1) * 0.55;
          const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
          return (
            <path
              key={`${from.id}-${to.id}`}
              d={d}
              fill="none"
              strokeWidth={2}
              className="stroke-muted-foreground/40"
            />
          );
        })}
      </svg>
    );
  };

  // ---- overlay helpers ----
  const measureNodeRect = React.useCallback((nodeId: string): Rect | null => {
    const vp = viewportRef.current;
    if (!vp) return null;

    const vpRect = vp.getBoundingClientRect();
    const el = vp.querySelector(
      `[data-nodeid="${nodeId}"]`,
    ) as HTMLElement | null;
    if (!el) return null;

    const r = el.getBoundingClientRect();
    return {
      x: r.left - vpRect.left,
      y: r.top - vpRect.top,
      w: r.width,
      h: r.height,
    };
  }, []);

  const openPanelFromNode = React.useCallback(
    (nodeId: string) => {
      const vp = viewportRef.current;
      if (!vp) return;

      const from = measureNodeRect(nodeId);
      if (!from) return;

      setPanelRect(from);
      setPanelOpen(true);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPanelToFull(true));
      });
    },
    [measureNodeRect],
  );

  const closePanelToNode = React.useCallback(
    (nodeId: string) => {
      const vp = viewportRef.current;
      if (!vp) return;

      const to = measureNodeRect(nodeId);
      setPanelToFull(false);

      if (!to) {
        setPanelOpen(false);
        return;
      }

      setPanelRect(to);
      const t = window.setTimeout(() => setPanelOpen(false), 280);
      timersRef.current.push(t);
    },
    [measureNodeRect],
  );

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const fullRect = React.useMemo((): Rect | null => {
    const vp = viewportRef.current;
    if (!vp) return null;
    return { x: 0, y: 0, w: vp.clientWidth, h: vp.clientHeight };
  }, [panelOpen]);

  const curRect: Rect | null = React.useMemo(() => {
    if (!panelOpen) return null;
    if (!panelRect) return null;
    if (!panelToFull) return panelRect;
    return fullRect ?? panelRect;
  }, [panelOpen, panelRect, panelToFull, fullRect]);

  // ---- tour list ----
  const tourList = React.useMemo(() => {
    if (tourIds && tourIds.length) return tourIds;
    const all: string[] = [];
    walk(data, (n) => all.push(n.id));
    return all;
  }, [data, tourIds]);

  React.useEffect(() => {
    tourListRef.current = tourList;
  }, [tourList]);

  // unified step runner
  const runStepFromCurrentIndex = React.useCallback(() => {
    const listNow = tourListRef.current;
    if (!animOn || !runningRef.current || listNow.length === 0) return;

    const chartMs = Math.max(0, Number(chartHoldSec) || 0) * 1000;
    const panelMs = Math.max(1, Number(panelHoldSec) || 1) * 1000;
    const afterCloseGapMs = 320;

    const nodeId = listNow[idxRef.current % listNow.length];
    idxRef.current += 1;

    setPanelOpen(false);
    setPanelToFull(false);

    ensureVisible(nodeId);
    setSelectedId(nodeId);
    onNodeChange?.(nodeId);

    const tOpen = window.setTimeout(() => openPanelFromNode(nodeId), chartMs);
    const tClose = window.setTimeout(
      () => closePanelToNode(nodeId),
      chartMs + panelMs,
    );
    const tNext = window.setTimeout(
      () => runStepFromCurrentIndex(),
      chartMs + panelMs + afterCloseGapMs,
    );

    timersRef.current.push(tOpen, tClose, tNext);
  }, [
    animOn,
    chartHoldSec,
    panelHoldSec,
    ensureVisible,
    openPanelFromNode,
    closePanelToNode,
    onNodeChange,
  ]);

  // ---- LOOP ----
  React.useEffect(() => {
    clearTimers();
    idxRef.current = 0;

    if (!animOn || tourList.length === 0) {
      runningRef.current = false;
      setPanelOpen(false);
      setPanelToFull(false);
      return;
    }

    runningRef.current = true;
    runStepFromCurrentIndex();

    return () => {
      runningRef.current = false;
      clearTimers();
    };
  }, [animOn, tourList, clearTimers, runStepFromCurrentIndex]);

  // jump: user clicks a node -> continue tour from there
  const jumpToNode = React.useCallback(
    (nodeId: string) => {
      const list = tourListRef.current;
      if (!list.length) return;

      const i = list.indexOf(nodeId);
      if (i >= 0) idxRef.current = i;

      clearTimers();
      if (!animOn || !runningRef.current) return;

      runStepFromCurrentIndex();
    },
    [animOn, clearTimers, runStepFromCurrentIndex],
  );

  return (
    <div className={cn("w-full h-full min-h-0 flex flex-col", className)}>
      <div className="relative flex-1 min-h-0 bg-[hsl(var(--background))] overflow-hidden">
        <div className="absolute left-1 top-1 z-20 flex items-center gap-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            manual
            onSearch={doSearch}
          />
          <div className="flex items-center bg-[hsl(var(--background))]">
            <IconButton title="Zoom out" onClick={zoomOut}>
              <ZoomOut className="w-4 h-4" />
            </IconButton>
            <IconButton title="Zoom in" onClick={zoomIn}>
              <ZoomIn className="w-4 h-4" />
            </IconButton>
            <IconButton title="Fit" onClick={fitToScreen}>
              <Maximize2 className="w-4 h-4" />
            </IconButton>
            <IconButton title="Reset" onClick={resetView}>
              <RefreshCcw className="w-4 h-4" />
            </IconButton>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="absolute inset-0 bg-muted/20 select-none touch-none outline-none"
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            className="absolute left-0 top-0"
            style={{
              transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
              transformOrigin: "0 0",
              width,
              height,
            }}
          >
            {renderEdges()}

            {layout.map((ln) => {
              const n = ln.node;
              const isSelected = ln.id === selectedId;
              const isMatch = matches.has(ln.id);
              const hasKids = (n.reports?.length ?? 0) > 0;
              const isCollapsed = collapsed.has(ln.id);

              return (
                <div
                  key={ln.id}
                  data-flow-node="true"
                  data-nodeid={ln.id}
                  className="absolute"
                  style={{
                    left: ln.x,
                    top: ln.y,
                    width: nodeWidth,
                    height: nodeHeight,
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <div
                    className={cn(
                      "h-full p-3 flex items-center gap-3 rounded-tl-xl rounded-br-xl border bg-[hsl(var(--background))] shadow-sm transition",
                      "hover:shadow-md",
                      isMatch
                        ? "border-[hsl(var(--primary)/0.7)]"
                        : "border-border",
                      isSelected
                        ? "border-2 border-green-900 bg-green-100 dark:bg-green-950/40"
                        : "",
                    )}
                    role="button"
                    tabIndex={-1}
                    onClick={() => {
                      ensureVisible(ln.id);
                      setSelectedId(ln.id);
                      onNodeChange?.(ln.id);
                      openPanelFromNode(ln.id);
                      jumpToNode(ln.id);
                    }}
                  >
                    <div className="h-12 w-12 rounded-tl-xl rounded-br-xl border bg-[hsl(var(--card))] flex items-center justify-center overflow-hidden">
                      {n.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fileUrl(n.imageUrl)}
                          alt={n.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="text-xs text-muted-foreground">IMG</div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm leading-5 truncate">
                            {n.name}
                          </div>
                          <div className="text-xs text-muted-foreground leading-5 truncate">
                            {n.title}
                          </div>
                        </div>

                        {hasKids ? (
                          <button
                            type="button"
                            data-nopan="true"
                            title={isCollapsed ? "Expand" : "Collapse"}
                            className="border p-1 hover:bg-[hsl(var(--primary))] hover:text-white hover:border-[hsl(var(--primary))]"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCollapse(ln.id);
                            }}
                          >
                            {isCollapsed ? (
                              <ChevronRight className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        ) : null}
                      </div>

                      {(n.dept || n.location) && (
                        <div className="mt-2 flex items-center gap-2 min-w-0">
                          {n.dept ? (
                            <span className="text-[9px] font-semibold bg-[hsl(var(--card))] truncate">
                              {n.dept}
                            </span>
                          ) : null}
                          {n.location ? (
                            <span className="text-[11px] text-muted-foreground truncate">
                              {n.location}
                            </span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {panelOpen && curRect ? (
            <div className="absolute inset-0 z-40 pointer-events-none">
              <div
                className={cn(
                  "absolute inset-0 bg-[hsl(var(--background))]/70 backdrop-blur-[2px] transition-opacity duration-200",
                  panelToFull ? "opacity-100" : "opacity-0",
                )}
              />

              <div
                data-flow-panel="true"
                className={cn(
                  "absolute bg-[hsl(var(--background))] border shadow-md rounded-tl-xl rounded-br-xl overflow-hidden pointer-events-auto select-text touch-auto",
                  "transition-all duration-300 ease-out",
                )}
                style={{
                  left: curRect.x,
                  top: curRect.y,
                  width: curRect.w,
                  height: curRect.h,
                }}
              >
                {renderContent({
                  nodeId: selectedId,
                  close: () => closePanelToNode(selectedId),
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}