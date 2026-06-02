// src\compos\other\flowchart.tsx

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
  Download,
  FileImage,
} from "lucide-react";

export type OrgNode = {
  id: string;
  name: string;
  title: string;
  imageUrl?: string;

  dept?: string;
  location?: string;
  email?: string;

  // ✅ tree
  reports?: OrgNode[];

  // ✅ allow custom meta/ui (used by folders flow)
  meta?: any;
  ui?: {
    color_hex?: string | null;
    color_key?: string | null;
    text_hex?: string | null;
  };

  tour?: boolean;
};

type ContextMenuItem = {
  key: string;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: (node: OrgNode) => void;
};

type FlowChartProps = {
  data: OrgNode;
  className?: string;

  nodeWidth?: number;
  nodeHeight?: number;
  levelGap?: number;
  siblingGap?: number;

  fitMinScale?: number;
  fitMaxScale?: number;

  // ✅ NEW
  showImage?: boolean; // folders: false

  onNodeClick?: (node: OrgNode) => void;
  renderNodeFooter?: (node: OrgNode) => React.ReactNode;

  contextMenu?: {
    enabled: boolean;
    items: (node: OrgNode) => ContextMenuItem[];
  };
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

const FILES_BASE_URL = import.meta.env.VITE_FILES_BASE_URL?.toString().trim() || "";

function fileUrl(p?: string) {
  if (!p) return "";
  if (/^https?:\/\//i.test(p) || /^\/\//.test(p) || p.startsWith("data:") || p.startsWith("blob:")) {
    return p;
  }
  if (!FILES_BASE_URL) return p;
  const base = FILES_BASE_URL.replace(/\/+$/, "");
  const path = p.replace(/^\/+/, "");
  return `${base}/${path}`;
}

function walk(node: OrgNode, fn: (n: OrgNode, parent?: OrgNode) => void, parent?: OrgNode) {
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
  const byId = new Map<string, LayoutNode>();

  walk(root, (n) => {
    if (!visibleIds.has(n.id)) return;

    const depth = depthMap.get(n.id) ?? 0;
    const xUnits = xMap.get(n.id) ?? 0;

    const x = xUnits * (nodeW + siblingGap);
    const y = depth * (nodeH + levelGap);

    const ln: LayoutNode = {
      id: n.id,
      node: n,
      depth,
      x,
      y,
      parentId: parentMap.get(n.id),
      childIds: childrenMap.get(n.id) ?? [],
    };

    layout.push(ln);
    byId.set(n.id, ln);
  });

  const minX = Math.min(...layout.map((n) => n.x));
  layout.forEach((n) => (n.x -= minX));

  const maxX = Math.max(...layout.map((n) => n.x));
  const maxY = Math.max(...layout.map((n) => n.y));

  const width = maxX + nodeW;
  const height = maxY + nodeH;

  return { layout, byId, width, height };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function nodeBg(n: OrgNode) {
  const hex = String(n?.ui?.color_hex || "").trim();
  return /^#[0-9a-f]{6}$/i.test(hex) ? hex : "";
}

function nodeInactive(n: OrgNode) {
  return String(n?.meta?.status || "").toLowerCase() === "inactive";
}

function buildExportSvg(opts: {
  layout: LayoutNode[];
  byId: Map<string, LayoutNode>;
  width: number;
  height: number;
  nodeW: number;
  nodeH: number;
  showImage: boolean;
}) {
  const { layout, byId, width, height, nodeW, nodeH, showImage } = opts;

  const svgNS = "http://www.w3.org/2000/svg";
  const xhtmlNS = "http://www.w3.org/1999/xhtml";

  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("xmlns", svgNS);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const bg = document.createElementNS(svgNS, "rect");
  bg.setAttribute("x", "0");
  bg.setAttribute("y", "0");
  bg.setAttribute("width", String(width));
  bg.setAttribute("height", String(height));
  bg.setAttribute("fill", "white");
  svg.appendChild(bg);

  for (const n of layout) {
    for (const cid of n.childIds) {
      const child = byId.get(cid);
      if (!child) continue;

      const x1 = n.x + nodeW / 2;
      const y1 = n.y + nodeH;
      const x2 = child.x + nodeW / 2;
      const y2 = child.y;
      const midY = y1 + (y2 - y1) * 0.55;

      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "rgba(80,80,80,0.35)");
      path.setAttribute("stroke-width", "2");
      svg.appendChild(path);
    }
  }

  for (const ln of layout) {
    const fo = document.createElementNS(svgNS, "foreignObject");
    fo.setAttribute("x", String(ln.x));
    fo.setAttribute("y", String(ln.y));
    fo.setAttribute("width", String(nodeW));
    fo.setAttribute("height", String(nodeH));

    const inactive = nodeInactive(ln.node);
    const bgHex = nodeBg(ln.node);

    const box = document.createElementNS(xhtmlNS, "div");
    box.setAttribute(
      "style",
      [
        "width:100%;height:100%;",
        `border:1px solid rgba(0,0,0,0.12);`,
        "border-radius:14px;",
        "box-shadow:0 2px 8px rgba(0,0,0,0.06);",
        `background:${bgHex || "#fff"};`,
        "font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;",
        "padding:12px;",
        `display:flex;gap:${showImage ? 12 : 0}px;align-items:center;`,
        "box-sizing:border-box;",
        inactive ? "opacity:0.75;" : "",
        inactive ? "border-left:4px solid #dc2626;" : "border-left:4px solid #059669;",
      ].join(""),
    );

    if (showImage) {
      const imgWrap = document.createElementNS(xhtmlNS, "div");
      imgWrap.setAttribute(
        "style",
        [
          "width:48px;height:48px;border-radius:12px;overflow:hidden;",
          "background:rgba(0,0,0,0.05);",
          "border:1px solid rgba(0,0,0,0.08);",
          "display:flex;align-items:center;justify-content:center;",
          "flex:0 0 auto;",
        ].join(""),
      );

      if (ln.node.imageUrl) {
        const img = document.createElementNS(xhtmlNS, "img");
        img.setAttribute("src", fileUrl(ln.node.imageUrl));
        img.setAttribute("style", "width:100%;height:100%;object-fit:cover;");
        imgWrap.appendChild(img);
      }

      box.appendChild(imgWrap);
    }

    const right = document.createElementNS(xhtmlNS, "div");
    right.setAttribute("style", "min-width:0;flex:1 1 auto;");

    const name = document.createElementNS(xhtmlNS, "div");
    name.textContent = ln.node.name;
    name.setAttribute(
      "style",
      "font-weight:700;font-size:14px;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;",
    );

    const title = document.createElementNS(xhtmlNS, "div");
    title.textContent = ln.node.title;
    title.setAttribute(
      "style",
      "color:rgba(0,0,0,0.6);font-size:12px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;",
    );

    right.appendChild(name);
    right.appendChild(title);

    box.appendChild(right);
    fo.appendChild(box);
    svg.appendChild(fo);
  }

  return svg;
}

async function exportAsSvg(opts: Parameters<typeof buildExportSvg>[0], filename: string) {
  const svg = buildExportSvg(opts);
  const serialized = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  downloadBlob(blob, filename);
}

async function exportAsPng(
  opts: Parameters<typeof buildExportSvg>[0],
  filename: string,
  scale = 2,
) {
  const svg = buildExportSvg(opts);
  const serialized = new XMLSerializer().serializeToString(svg);
  const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.crossOrigin = "anonymous";

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to load SVG for export"));
    img.src = url;
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(opts.width * scale);
  canvas.height = Math.ceil(opts.height * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.scale(scale, scale);
  ctx.drawImage(img, 0, 0);

  URL.revokeObjectURL(url);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png");
  });

  downloadBlob(blob, filename);
}

export default function FlowChart({
  data,
  className,
  nodeWidth = 280,
  nodeHeight = 88,
  levelGap = 64,
  siblingGap = 48,

  fitMinScale = 0.25,
  fitMaxScale = 1,

  showImage = true,

  onNodeClick,
  renderNodeFooter,
  contextMenu,
}: FlowChartProps) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);

  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = React.useState<string>(data.id);

  const [query, setQuery] = React.useState("");

  // pan/zoom
  const [scale, setScale] = React.useState(1);
  const [tx, setTx] = React.useState(0);
  const [ty, setTy] = React.useState(0);

  // custom context menu state
  const [cm, setCm] = React.useState<{
    open: boolean;
    x: number;
    y: number;
    node?: OrgNode;
    items: ContextMenuItem[];
  }>({ open: false, x: 0, y: 0, items: [] });

  const index = React.useMemo(() => buildIndex(data), [data]);

  const { layout, byId, width, height } = React.useMemo(
    () => computeLayout(data, collapsed, nodeWidth, nodeHeight, levelGap, siblingGap),
    [data, collapsed, nodeWidth, nodeHeight, levelGap, siblingGap],
  );

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return new Set<string>();
    const ids = new Set<string>();
    walk(data, (n) => {
      const hay = `${n.name} ${n.title} ${n.dept ?? ""} ${n.location ?? ""}`.toLowerCase();
      if (hay.includes(q)) ids.add(n.id);
    });
    return ids;
  }, [data, query]);

  const closeContextMenu = React.useCallback(() => {
    setCm((p) => ({ ...p, open: false }));
  }, []);

  React.useEffect(() => {
    const onDoc = () => closeContextMenu();
    document.addEventListener("click", onDoc);
    document.addEventListener("contextmenu", onDoc);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("contextmenu", onDoc);
    };
  }, [closeContextMenu]);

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

  const centerOn = React.useCallback(
    (id: string) => {
      const ln = byId.get(id);
      const vp = viewportRef.current;
      if (!ln || !vp) return;

      const vw = vp.clientWidth;
      const vh = vp.clientHeight;

      const targetX = ln.x + nodeWidth / 2;
      const targetY = ln.y + nodeHeight / 2;

      setTx(vw / 2 - targetX * scale);
      setTy(vh / 2 - targetY * scale);
    },
    [byId, nodeWidth, nodeHeight, scale],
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

  const resetView = () => {
    setScale(1);
    setTx(0);
    setTy(0);
  };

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

  const onWheel = (e: React.WheelEvent) => {
    if (!viewportRef.current) return;
    e.preventDefault();

    const delta = -e.deltaY;
    const factor = delta > 0 ? 1.08 : 1 / 1.08;
    const nextScale = clamp(scale * factor, 0.25, 2.5);

    const rect = viewportRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const cx = (px - tx) / scale;
    const cy = (py - ty) / scale;

    setScale(nextScale);
    setTx(px - cx * nextScale);
    setTy(py - cy * nextScale);
  };

  const dragRef = React.useRef<{ x: number; y: number; tx: number; ty: number; active: boolean } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = e.target as HTMLElement;
    if (el.closest("[data-flow-node='true']")) return;
    if (el.closest("button,a,input,textarea,[role='menuitem'],[data-nopan='true']")) return;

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
      const hay = `${n.name} ${n.title} ${n.dept ?? ""} ${n.location ?? ""}`.toLowerCase();
      if (hay.includes(q)) first = n;
    });

    if (!first) return;

    ensureVisible(first.id);
    setSelectedId(first.id);
    requestAnimationFrame(() => centerOn(first!.id));
  };

  const moveSelection = (dir: "up" | "down" | "left" | "right") => {
    const cur = selectedId;
    const parent = index.parentOf.get(cur);
    const siblings = parent ? index.childrenOf.get(parent) ?? [] : [data.id];
    const idx = siblings.indexOf(cur);
    const children = index.childrenOf.get(cur) ?? [];

    let next: string | undefined;

    if (dir === "up") next = parent ?? cur;
    if (dir === "down") next = children[0] ?? cur;
    if (dir === "left") next = idx > 0 ? siblings[idx - 1] : cur;
    if (dir === "right") next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : cur;

    if (next && next !== cur) {
      ensureVisible(next);
      setSelectedId(next);
      requestAnimationFrame(() => centerOn(next));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;

    if (e.key === "ArrowUp") {
      e.preventDefault();
      moveSelection("up");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveSelection("down");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveSelection("left");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      moveSelection("right");
    } else if (e.key === " ") {
      e.preventDefault();
      toggleCollapse(selectedId);
    } else if (e.key === "Enter") {
      e.preventDefault();
      centerOn(selectedId);
    }
  };

  const renderEdges = () => {
    const edges: Array<{ from: LayoutNode; to: LayoutNode }> = [];
    for (const n of layout) {
      n.childIds.forEach((cid) => {
        const child = byId.get(cid);
        if (child) edges.push({ from: n, to: child });
      });
    }

    return (
      <svg width={width} height={height} className="absolute left-0 top-0 pointer-events-none">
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

  const doExportSvg = () =>
    exportAsSvg(
      { layout, byId, width, height, nodeW: nodeWidth, nodeH: nodeHeight, showImage },
      "flow-chart.svg",
    );

  const doExportPng = () =>
    exportAsPng(
      { layout, byId, width, height, nodeW: nodeWidth, nodeH: nodeHeight, showImage },
      "flow-chart.png",
      2,
    );

  const openContextMenu = (e: React.MouseEvent, node: OrgNode) => {
    if (!contextMenu?.enabled) return;
    e.preventDefault();
    e.stopPropagation();

    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();

    const items = contextMenu.items(node) ?? [];
    if (items.length === 0) return;

    setCm({
      open: true,
      node,
      items,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div className={cn("w-full h-full min-h-0", className)}>
      <div className="relative w-full h-full min-h-0 bg-[hsl(var(--background))] overflow-hidden">
        <div className="absolute left-1 top-1 z-20 flex items-center gap-1">
          <SearchInput value={query} onChange={setQuery} manual onSearch={doSearch} />

          <div className="flex items-center bg-[hsl(var(--background))]">
            <IconButton title="Zoom out" onClick={() => zoomOut()}>
              <ZoomOut className="w-4 h-4" />
            </IconButton>
            <IconButton title="Zoom in" onClick={() => zoomIn()}>
              <ZoomIn className="w-4 h-4" />
            </IconButton>
            <IconButton title="Fit" onClick={() => fitToScreen()}>
              <Maximize2 className="w-4 h-4" />
            </IconButton>
            <IconButton title="Reset" onClick={() => resetView()}>
              <RefreshCcw className="w-4 h-4" />
            </IconButton>
            <IconButton title="Export SVG" onClick={() => doExportSvg()}>
              <Download className="w-4 h-4" />
            </IconButton>
            <IconButton title="Export PNG" onClick={() => doExportPng()}>
              <FileImage className="w-4 h-4" />
            </IconButton>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="absolute inset-0 bg-muted/20 select-none touch-none outline-none"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onWheel={onWheel}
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

              const inactive = nodeInactive(n);
              const bgHex = nodeBg(n);

              return (
                <div
                  key={ln.id}
                  data-flow-node="true"
                  className="absolute"
                  style={{ left: ln.x, top: ln.y, width: nodeWidth, height: nodeHeight }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onContextMenu={(e) => openContextMenu(e, n)}
                >
                  <div
                    className={cn(
                      "h-full p-3 flex items-center rounded-tl-xl rounded-br-xl border shadow-sm transition",
                      showImage ? "gap-3" : "gap-0",
                      "hover:shadow-md",
                      inactive ? "opacity-75 border-l-4 border-l-red-600" : "border-l-4 border-l-emerald-600",
                      isSelected ? "ring-2 ring-[hsl(var(--primary))]" : "",
                      isMatch ? "border-[hsl(var(--primary)/0.7)]" : "border-border",
                    )}
                    style={bgHex ? { background: bgHex } : undefined}
                    role="button"
                    tabIndex={-1}
                    onClick={() => {
                      ensureVisible(ln.id);
                      setSelectedId(ln.id);
                      onNodeClick?.(n);
                      closeContextMenu();
                    }}
                  >
                    {showImage ? (
                      <div className="h-12 w-12 rounded-tl-xl rounded-br-xl border bg-[hsl(var(--card))] flex items-center justify-center overflow-hidden">
                        {n.imageUrl ? (
                          <img src={fileUrl(n.imageUrl)} alt={n.name} className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                    ) : null}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm leading-5 truncate">{n.name}</div>
                          <div className="text-xs text-muted-foreground leading-5 truncate">{n.title}</div>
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
                            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        ) : null}
                      </div>

                      {(n.dept || n.location) ? (
                        <div className="mt-2 flex items-center gap-2 min-w-0">
                          {n.dept ? (
                            <span className="text-[9px] font-semibold bg-[hsl(var(--card))] truncate">{n.dept}</span>
                          ) : null}
                          {n.location ? (
                            <span className="text-[11px] text-muted-foreground truncate">{n.location}</span>
                          ) : null}
                        </div>
                      ) : null}

                      {renderNodeFooter ? (
                        <div
                          className="mt-2"
                          data-nopan="true"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {renderNodeFooter(n)}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {cm.open && cm.node ? (
            <div
              className="absolute z-30 border bg-[hsl(var(--background))] shadow-md"
              style={{ left: cm.x, top: cm.y, minWidth: 180 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {cm.items.map((it) => (
                <button
                  key={it.key}
                  type="button"
                  disabled={it.disabled}
                  className={cn(
                    "w-full text-left px-2 py-1 text-[12px] hover:bg-[hsl(var(--primary))] hover:text-white disabled:opacity-50 disabled:pointer-events-none",
                    it.danger ? "text-red-600 hover:bg-red-600" : "",
                  )}
                  onClick={() => {
                    it.onSelect(cm.node!);
                    closeContextMenu();
                  }}
                >
                  {it.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}