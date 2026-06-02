// src\compos\other\SimpleTabs.tsx

import React, {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";

type Tab = {
  title?: string;
  titleNode?: ReactNode;
  content: ReactNode;
  showDot: boolean;
  key?: string;
  disabled?: boolean;
};

type Props = {
  tabs: Tab[];
  className?: string;
  distributeTab?: boolean;
  activeIndex: number;
  onTabChange: (index: number, title: string) => void;
  variant?: "horizontal" | "vertical";
  contentClass?: string;
};

export default function SimpleTabs(props: Props) {
  const variant = props.variant ?? "horizontal";
  return variant === "vertical" ? (
    <VerticalTabs {...props} />
  ) : (
    <HorizontalTabs {...props} />
  );
}

function tabTextTitle(t: Tab) {
  if (t?.title != null && String(t.title).trim() !== "") return String(t.title);

  const n = t?.titleNode as any;
  if (typeof n === "string" || typeof n === "number") return String(n);

  return "";
}

function tabRenderTitle(t: Tab) {
  if (t?.titleNode != null) return <>{t.titleNode}</>;
  if (t?.title != null && String(t.title).trim() !== "") return <>{t.title}</>;
  return <span className="opacity-70">Tab</span>;
}

function HorizontalTabs({
  tabs,
  className,
  activeIndex,
  onTabChange,
  contentClass = "p-4",
}: Props) {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const leftBtnRef = useRef<HTMLButtonElement | null>(null);
  const rightBtnRef = useRef<HTMLButtonElement | null>(null);
  const measureBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [startIdx, setStartIdx] = useState(0);
  const [range, setRange] = useState({ start: 0, end: 0 });
  const [menuSide, setMenuSide] = useState<null | "left" | "right">(null);

  const GAP_PX = 4;

  const tabsKey = useMemo(
    () => tabs.map((t, i) => t.key ?? tabTextTitle(t) ?? String(i)).join("|"),
    [tabs],
  );

  const getAvailableWidth = () => {
    const header = headerRef.current;
    if (!header) return 0;
    const total = header.clientWidth;
    const lw = leftBtnRef.current?.offsetWidth ?? 32;
    const rw = rightBtnRef.current?.offsetWidth ?? 32;
    return Math.max(0, total - lw - rw - 2);
  };

  const readTabWidths = () =>
    tabs.map((_, i) => {
      const el = measureBtnRefs.current[i];
      if (!el) return 80;
      return Math.ceil(el.getBoundingClientRect().width);
    });

  const computeEndFrom = (start: number, widths: number[], avail: number) => {
    const n = widths.length;
    if (n === 0) return 0;

    let used = 0;
    let end = start - 1;

    for (let i = start; i < n; i++) {
      const add = widths[i] + (i > start ? GAP_PX : 0);

      if (end < start) {
        end = i;
        used = widths[i];
        continue;
      }

      if (used + add <= avail) {
        used += add;
        end = i;
      } else break;
    }

    return Math.max(start, end);
  };

  const computeBestStartForActive = (
    currentStart: number,
    widths: number[],
    avail: number,
    active: number,
  ) => {
    const n = widths.length;
    if (n === 0) return 0;

    let start = Math.min(Math.max(currentStart, 0), n - 1);

    if (active < start) start = active;

    let s = Math.min(Math.max(start, 0), n - 1);
    while (s > 0) {
      const tryStart = s - 1;
      const end = computeEndFrom(tryStart, widths, avail);
      if (end >= active) s = tryStart;
      else break;
    }

    const e = computeEndFrom(s, widths, avail);
    if (active > e) s = active;

    return s;
  };

  const recalc = () => {
    const avail = getAvailableWidth();
    const widths = readTabWidths();
    const n = widths.length;

    if (n === 0) {
      setRange({ start: 0, end: 0 });
      setStartIdx(0);
      return;
    }

    const safeActive = Math.min(Math.max(activeIndex, 0), n - 1);
    const nextStart = computeBestStartForActive(startIdx, widths, avail, safeActive);
    const nextEnd = computeEndFrom(nextStart, widths, avail);

    setStartIdx(nextStart);
    setRange({ start: nextStart, end: nextEnd });
  };

  useLayoutEffect(() => {
    const raf = requestAnimationFrame(recalc);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs.length, tabsKey]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const ro = new ResizeObserver(() => recalc());
    ro.observe(header);

    window.addEventListener("resize", recalc);

    const t1 = window.setTimeout(recalc, 50);
    const t2 = window.setTimeout(recalc, 200);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recalc);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs.length, tabsKey]);

  useEffect(() => {
    recalc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  useEffect(() => {
    if (!menuSide) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuSide(null);
    };
    const onDown = (e: MouseEvent) => {
      const header = headerRef.current;
      if (!header) return;
      if (e.target instanceof Node && !header.contains(e.target)) setMenuSide(null);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [menuSide]);

  const safeActive = Math.min(
    Math.max(activeIndex, 0),
    Math.max(0, tabs.length - 1),
  );
  const visibleTabs = tabs.slice(range.start, range.end + 1);

  const hiddenLeft = range.start > 0;
  const hiddenRight = range.end < tabs.length - 1;

  const dotCls = (active: boolean) =>
    cn("h-2 w-2 rounded-none", active ? "bg-white" : "bg-orange-500");

  const ArrowBtn = ({
    dir,
    disabled,
    onClick,
    btnRef,
  }: {
    dir: "left" | "right";
    disabled: boolean;
    onClick: () => void;
    btnRef: React.RefObject<HTMLButtonElement | null>;
  }) => (
    <button
      type="button"
      aria-label={dir === "left" ? "Previous tabs" : "Next tabs"}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        onClick();
      }}
      className={cn(
        "h-8 w-8 grid place-items-center shrink-0",
        "border-b border-border bg-background text-muted-foreground hover:text-foreground",
        "rounded-none",
        disabled && "opacity-40 cursor-not-allowed hover:text-muted-foreground",
      )}
      ref={btnRef}
    >
      {dir === "left" ? (
        <ChevronLeft className="h-4 w-4" />
      ) : (
        <ChevronRight className="h-4 w-4" />
      )}
    </button>
  );

  const tabBtnBase = useMemo(
    () =>
      cn(
        "relative h-8 px-3 text-[12px] transition-colors",
        "flex items-center gap-2 justify-center",
        "whitespace-nowrap select-none",
        "focus:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        "rounded-none",
      ),
    [],
  );

  const selectTab = (idx: number) => {
    if (tabs[idx]?.disabled) return;
    onTabChange(idx, tabTextTitle(tabs[idx]) || "");
    setMenuSide(null);
  };

  return (
    <div className={cn("w-full h-full min-h-0 flex flex-col overflow-hidden", className)}>
      <div className="absolute -left-[99999px] -top-[99999px] opacity-0 pointer-events-none">
        <div className="flex gap-1">
          {tabs.map((tab, idx) => (
            <button
              key={tab.key ?? idx}
              type="button"
              ref={(el) => {
                measureBtnRefs.current[idx] = el;
              }}
              className={cn(tabBtnBase, "font-bold")}
            >
              {tab.showDot && <span className={dotCls(false)} />}
              <span>{tabRenderTitle(tab)}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        ref={headerRef}
        className="relative flex items-stretch h-8 shrink-0 bg-background border-b border-border overflow-visible"
      >
        <div className="relative shrink-0">
          <ArrowBtn
            dir="left"
            disabled={!hiddenLeft}
            btnRef={leftBtnRef}
            onClick={() => setMenuSide((v) => (v === "left" ? null : "left"))}
          />

          {menuSide === "left" && hiddenLeft && (
            <div className="absolute left-0 top-full z-50 mt-1 w-[220px] border border-border bg-background shadow-sm max-h-[60vh] overflow-auto">
              {tabs.slice(0, range.start).map((t, i) => {
                const disabled = !!t.disabled;
                return (
                  <button
                    key={t.key ?? i}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectTab(i)}
                    className={cn(
                      "w-full px-2 py-2 text-[12px] flex items-center gap-2 text-left",
                      "hover:bg-accent rounded-none",
                      i === safeActive &&
                        "bg-primary text-primary-foreground font-bold hover:bg-primary",
                      disabled &&
                        "opacity-40 cursor-not-allowed hover:bg-transparent",
                    )}
                  >
                    {t.showDot && <span className={dotCls(i === safeActive)} />}
                    <span className="truncate">{tabRenderTitle(t)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="flex gap-1 h-8 items-stretch">
            {visibleTabs.map((tab, localIdx) => {
              const idx = range.start + localIdx;
              const active = idx === safeActive;
              const disabled = !!tab.disabled;

              return (
                <button
                  key={tab.key ?? idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => selectTab(idx)}
                  className={cn(
                    tabBtnBase,
                    "shrink-0",
                    active
                      ? cn(
                          "bg-primary text-primary-foreground font-bold",
                          "after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1px] after:bg-primary",
                        )
                      : "text-muted-foreground hover:text-foreground",
                    disabled &&
                      "opacity-40 cursor-not-allowed hover:text-muted-foreground",
                  )}
                >
                  {tab.showDot && <span className={dotCls(active)} />}
                  <span className="truncate">{tabRenderTitle(tab)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative shrink-0">
          <ArrowBtn
            dir="right"
            disabled={!hiddenRight}
            btnRef={rightBtnRef}
            onClick={() => setMenuSide((v) => (v === "right" ? null : "right"))}
          />

          {menuSide === "right" && hiddenRight && (
            <div className="absolute right-0 top-full z-50 mt-1 w-[220px] border border-border bg-background shadow-sm max-h-[60vh] overflow-auto">
              {tabs.slice(range.end + 1).map((t, off) => {
                const idx = range.end + 1 + off;
                const disabled = !!t.disabled;

                return (
                  <button
                    key={t.key ?? idx}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectTab(idx)}
                    className={cn(
                      "w-full px-2 py-2 text-[12px] flex items-center gap-2 text-left",
                      "hover:bg-accent rounded-none",
                      idx === safeActive &&
                        "bg-primary text-primary-foreground font-bold hover:bg-primary",
                      disabled &&
                        "opacity-40 cursor-not-allowed hover:bg-transparent",
                    )}
                  >
                    {t.showDot && (
                      <span className={dotCls(idx === safeActive)} />
                    )}
                    <span className="truncate">{tabRenderTitle(t)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div
        className={cn(
          "flex-1 min-h-0 border border-border border-t-0 rounded-none bg-background",
          "overflow-y-auto overflow-x-hidden",
          contentClass,
        )}
      >
        {tabs[safeActive]?.content}
      </div>
    </div>
  );
}

function VerticalTabs({
  tabs,
  className,
  activeIndex,
  onTabChange,
  contentClass,
}: Props) {
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement | null>(null);

  const desktopBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeActive = Math.min(
    Math.max(activeIndex, 0),
    Math.max(0, tabs.length - 1),
  );
  const activeTitleText =
    tabTextTitle(tabs[safeActive] || ({} as Tab)) || "Tabs";

  const dotCls = (active: boolean) =>
    cn("h-2 w-2 rounded-none", active ? "bg-white" : "bg-orange-500");

  const selectTab = (idx: number) => {
    if (tabs[idx]?.disabled) return;
    onTabChange(idx, tabTextTitle(tabs[idx]) || "");
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      const el = popRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  useEffect(() => {
    const el = desktopBtnRefs.current[safeActive];
    if (!el) return;
    requestAnimationFrame(() => el.scrollIntoView({ block: "nearest" }));
  }, [safeActive]);

  useEffect(() => {
    if (!open) return;
    const el = mobileBtnRefs.current[safeActive];
    if (!el) return;
    requestAnimationFrame(() => el.scrollIntoView({ block: "nearest" }));
  }, [open, safeActive]);

  const tabBtnBase = cn(
    "relative w-full px-2 py-2 text-[12px] transition-colors",
    "flex items-center gap-2 justify-start",
    "whitespace-nowrap select-none",
    "focus:outline-none focus-visible:ring-1 focus-visible:ring-ring",
    "rounded-none",
  );

  return (
    <div className={cn("w-full h-full min-h-0 overflow-hidden", className)}>
      <div className="w-full h-full min-h-0 flex">
        <aside className="hidden md:flex shrink-0 min-h-0 bg-background">
          <div className="min-h-0 w-[180px] border border-border overflow-y-auto overflow-x-hidden">
            {tabs.map((tab, idx) => {
              const active = idx === safeActive;
              const disabled = !!tab.disabled;
              return (
                <button
                  key={tab.key ?? idx}
                  type="button"
                  disabled={disabled}
                  ref={(el) => {
                    desktopBtnRefs.current[idx] = el;
                  }}
                  onClick={() => selectTab(idx)}
                  className={cn(
                    tabBtnBase,
                    "border-b border-border last:border-b-0",
                    active
                      ? "bg-primary text-primary-foreground font-bold"
                      : "text-muted-foreground hover:text-foreground",
                    disabled &&
                      "opacity-40 cursor-not-allowed hover:text-muted-foreground",
                  )}
                >
                  {tab.showDot && <span className={dotCls(active)} />}
                  <span className="truncate">{tabRenderTitle(tab)}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div
            ref={popRef}
            className="md:hidden relative h-10 shrink-0 border border-border bg-background flex items-center"
          >
            <button
              type="button"
              aria-label="Open tabs menu"
              onClick={() => setOpen((v) => !v)}
              className={cn(
                "h-full w-10 grid place-items-center",
                "border-r border-border",
                "text-muted-foreground hover:text-foreground",
                "rounded-none focus:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              )}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="flex-1 px-2 text-[12px] font-semibold truncate">
              {activeTitleText}
            </div>

            {open && (
              <div className="absolute left-0 right-0 top-full z-50 border border-border bg-background shadow-sm max-h-[60vh] overflow-y-auto overflow-x-hidden">
                {tabs.map((tab, idx) => {
                  const active = idx === safeActive;
                  const disabled = !!tab.disabled;
                  return (
                    <button
                      key={tab.key ?? idx}
                      type="button"
                      disabled={disabled}
                      ref={(el) => {
                        mobileBtnRefs.current[idx] = el;
                      }}
                      onClick={() => selectTab(idx)}
                      className={cn(
                        tabBtnBase,
                        "border-b border-border last:border-b-0",
                        active
                          ? "bg-primary text-primary-foreground font-bold"
                          : "text-muted-foreground hover:text-foreground",
                        disabled &&
                          "opacity-40 cursor-not-allowed hover:text-muted-foreground",
                      )}
                    >
                      {tab.showDot && <span className={dotCls(active)} />}
                      <span className="truncate">{tabRenderTitle(tab)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className={cn(
              "flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-none bg-background",
              "border border-border border-t-0 md:border-t md:border-l-0",
              contentClass,
            )}
          >
            {tabs[safeActive]?.content}
          </div>
        </section>
      </div>
    </div>
  );
}