// erp-frontend/src/compos/scope/BusinessUnitSelector.tsx
"use client";

import * as React from "react";
import { Building2, Check } from "lucide-react";
import { toast } from "react-toastify";

import { cn } from "@/lib/utils";
import { http, unwrap, apiErrMsg } from "@/api/http";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

import SmartSelect from "@/compos/other/SmartSelect";

/* =========================================================
   API (local to this component)
========================================================= */

type DropdownOptionDTO = { value: string; label: string; code?: string };
type DropdownsDTO = {
  dropdowns: Record<string, DropdownOptionDTO[]>;
  missing_keys?: string[];
  empty_keys?: string[];
};

type Opt = { value: string; label: string; code?: string };

const API_PREFIX = "/org";
const MASTER_KEY = "business_units";

// module cache
let _cache: { status: Status; list: Opt[] } | null = null;
let _inflight: Promise<{ list: Opt[]; missing: string[]; empty: string[] }> | null = null;

type Status = "active" | "inactive" | "all";

async function fetchBusinessUnits(status: Status) {
  if (_cache && _cache.status === status) {
    return {
      list: _cache.list,
      missing: [] as string[],
      empty: _cache.list.length ? ([] as string[]) : [MASTER_KEY],
    };
  }

  if (_inflight) return _inflight;

  _inflight = (async () => {
    try {
      const qs = new URLSearchParams();
      qs.set("keys", MASTER_KEY);
      qs.set("status", status);

      const res = await http.get(`${API_PREFIX}/dropdowns?${qs.toString()}`);
      const dto = unwrap<DropdownsDTO>(res as any);

      const list = Array.isArray(dto?.dropdowns?.[MASTER_KEY])
        ? dto.dropdowns[MASTER_KEY].map((x) => ({
            value: x.value,
            code: x.code,
            label: x.code ? `${x.label} (${x.code})` : x.label,
          }))
        : [];

      const missing = Array.isArray(dto?.missing_keys) ? dto.missing_keys : [];
      const empty = Array.isArray(dto?.empty_keys) ? dto.empty_keys : [];

      _cache = { status, list };
      return { list, missing, empty };
    } catch (e) {
      throw new Error(apiErrMsg(e));
    } finally {
      _inflight = null;
    }
  })();

  return _inflight;
}

/* =========================================================
   localStorage (optional persistence)
========================================================= */

const EVENT = "app-scope-change";

function readJSON(key: string) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJSON(key: string, v: any) {
  window.localStorage.setItem(key, JSON.stringify(v));
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { key } }));
}

function useLocalStorageValue<T>(key: string, enabled: boolean, fallback: T) {
  const [val, setVal] = React.useState<T>(() => {
    if (!enabled || typeof window === "undefined") return fallback;
    const v = readJSON(key);
    return (v ?? fallback) as T;
  });

  React.useEffect(() => {
    if (!enabled) return;
    const onEvt = (e: Event) => {
      const ce = e as CustomEvent;
      if (ce?.detail?.key && ce.detail.key !== key) return;
      const v = readJSON(key);
      setVal((v ?? fallback) as T);
    };
    window.addEventListener(EVENT, onEvt);
    window.addEventListener("storage", onEvt);
    return () => {
      window.removeEventListener(EVENT, onEvt);
      window.removeEventListener("storage", onEvt);
    };
  }, [key, enabled, fallback]);

  const setAndPersist = React.useCallback(
    (next: T) => {
      setVal(next);
      if (enabled) writeJSON(key, next);
    },
    [enabled, key],
  );

  return [val, setAndPersist] as const;
}

/* =========================================================
   Responsive helper (md breakpoint)
========================================================= */

function useIsMobileMd() {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setIsMobile(!!mq.matches);

    onChange();

    if ((mq as any).addEventListener) (mq as any).addEventListener("change", onChange);
    else (mq as any).addListener(onChange);

    return () => {
      if ((mq as any).removeEventListener) (mq as any).removeEventListener("change", onChange);
      else (mq as any).removeListener(onChange);
    };
  }, []);

  return isMobile;
}

/* =========================================================
   Component
========================================================= */

function toneClass(selCount: number, total: number) {
  if (!total || selCount === 0) return "bg-orange-600 border-orange-600 hover:bg-orange-700 hover:border-orange-700";
  if (selCount >= total) return "bg-green-600 border-green-600 hover:bg-green-700 hover:border-green-700";
  return "bg-blue-600 border-blue-600 hover:bg-blue-700 hover:border-blue-700";
}

type ApplyMode = "instant" | "onDone";

export default function BusinessUnitSelector({
  variant = "select",
  mode = "multi",
  className,
  disabled,

  // ✅ new: auto switch select->icon on mobile
  responsive = true,

  // ✅ new: className only for the icon button (width/height etc.)
  buttonClassName,

  border = false,
  applyMode = "onDone",
  status = "active",

  value,
  onChange,

  persist = "none",
  storageKey = "app.scope.business_units",

  selectAllOnLoad = true,

  onStateChange,
}: {
  variant?: "icon" | "select";
  mode?: "multi" | "single";
  className?: string;
  disabled?: boolean;

  responsive?: boolean;

  /** applied to the icon button only (use for w/h etc.) */
  buttonClassName?: string;

  border?: boolean;
  applyMode?: ApplyMode;

  status?: Status;

  value?: string | string[];
  onChange?: (v: string | string[]) => void;

  persist?: "none" | "local";
  storageKey?: string;

  selectAllOnLoad?: boolean;

  onStateChange?: (s: { loading: boolean; error?: string; missing?: boolean; empty?: boolean }) => void;
}) {
  const isMulti = mode === "multi";
  const isControlled = value !== undefined;
  const isMobile = useIsMobileMd();
  const effectiveVariant = React.useMemo<"icon" | "select">(() => {
    if (variant === "select" && responsive) return isMobile ? "icon" : "select";
    return variant;
  }, [variant, responsive, isMobile]);

  const [opts, setOpts] = React.useState<Opt[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState<string>("");

  const [persisted, setPersisted] = useLocalStorageValue<any>(
    storageKey,
    persist === "local" && !isControlled,
    isMulti ? ([] as string[]) : "",
  );

  const selected = (isControlled ? value : persisted) as any;
  const selectedArr: string[] = Array.isArray(selected) ? selected : selected ? [String(selected)] : [];

  const selectedSet = React.useMemo(() => new Set(selectedArr), [selectedArr]);

  const setSelected = React.useCallback(
    (next: string | string[]) => {
      if (!isControlled) setPersisted(next as any);
      onChange?.(next);
    },
    [isControlled, onChange, setPersisted],
  );

  React.useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr("");
      onStateChange?.({ loading: true });

      try {
        const res = await fetchBusinessUnits(status);

        const missing = res.missing.includes(MASTER_KEY);
        const empty = res.empty.includes(MASTER_KEY) || res.list.length === 0;

        if (!alive) return;

        setOpts(res.list);
        setLoading(false);

        onStateChange?.({ loading: false, missing, empty });

        if (missing) toast.error(`Dropdown missing: ${MASTER_KEY}`);
        if (empty) toast.error(`Dropdown empty: ${MASTER_KEY}`);
      } catch (e: any) {
        if (!alive) return;
        const msg = e?.message || "Failed to load business units";
        setErr(msg);
        setOpts([]);
        setLoading(false);
        onStateChange?.({ loading: false, error: msg, empty: true });
        toast.error(msg);
      }
    })();

    return () => {
      alive = false;
    };
  }, [status, onStateChange]);

  React.useEffect(() => {
    if (!selectAllOnLoad) return;
    if (!isMulti) return;
    if (!opts.length) return;
    if (selectedArr.length) return;

    setSelected(opts.map((o) => o.value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectAllOnLoad, isMulti, opts, selectedArr.length, setSelected]);

  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");

  const [draftArr, setDraftArr] = React.useState<string[]>(selectedArr);

  React.useEffect(() => {
    if (!open) return;
    if (applyMode !== "onDone") return;
    setDraftArr(selectedArr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, applyMode, selectedArr.join(",")]);

  const workingArr = applyMode === "onDone" ? draftArr : selectedArr;
  const workingSet = React.useMemo(() => new Set(workingArr), [workingArr]);

  const filtered = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return opts;
    return opts.filter((o) => o.label.toLowerCase().includes(s));
  }, [opts, q]);

  const visibleValues = React.useMemo(() => filtered.map((o) => o.value), [filtered]);

  const allVisibleSelected = React.useMemo(() => {
    return isMulti && visibleValues.length > 0 && visibleValues.every((v) => workingSet.has(v));
  }, [isMulti, visibleValues, workingSet]);

  const toggle = (val: string) => {
    if (disabled || loading || err) return;

    if (applyMode === "onDone") {
      if (!isMulti) {
        setDraftArr([val]);
        return;
      }
      setDraftArr((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
      return;
    }

    if (!isMulti) {
      setSelected(val);
      setOpen(false);
      return;
    }

    const next = selectedSet.has(val) ? selectedArr.filter((x) => x !== val) : [...selectedArr, val];
    setSelected(next);
  };

  const toggleAllVisible = () => {
    if (!isMulti) return;
    if (disabled || loading || err) return;
    if (!visibleValues.length) return;

    if (applyMode === "onDone") {
      setDraftArr((prev) => {
        if (allVisibleSelected) return prev.filter((x) => !visibleValues.includes(x));
        return Array.from(new Set([...prev, ...visibleValues]));
      });
      return;
    }

    if (allVisibleSelected) setSelected(selectedArr.filter((x) => !visibleValues.includes(x)));
    else setSelected(Array.from(new Set([...selectedArr, ...visibleValues])));
  };

  const btnTitle = isMulti ? `BU: ${selectedArr.length}/${opts.length}` : `BU: ${selectedArr[0] ? "Selected" : "None"}`;
  const allDisabled = !visibleValues.length || loading || !!disabled || !!err;

  return effectiveVariant === "select" ? (
    <BusinessUnitSmartSelect
      mode={mode}
      opts={opts}
      loading={loading}
      disabled={!!disabled || !!err}
      border={border}
      value={selected}
      onChange={setSelected}
      className={className}
    />
  ) : (
    <Popover open={open} onOpenChange={(v) => (!disabled && !err ? setOpen(v) : null)}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon"
          title={btnTitle}
          disabled={disabled || !!err}
          className={cn(
            "rounded-none border text-white h-9 w-9",
            toneClass(isMulti ? selectedArr.length : selectedArr[0] ? 1 : 0, opts.length),
            className,
            buttonClassName, // ✅ new hook
          )}
        >
          <Building2 size={18} />
        </Button>
      </PopoverTrigger>

      {!disabled && !err && (
        <PopoverContent align="end" className={cn("rounded-none p-0", "w-[calc(100vw-24px)] max-w-[360px]")}>
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div className="text-sm font-medium">Business Unit</div>
            <div className="text-xs text-muted-foreground">
              {loading
                ? "Loading..."
                : isMulti
                  ? `${workingArr.length}/${opts.length}`
                  : workingArr[0]
                    ? "Selected"
                    : "None"}
            </div>
          </div>

          <Command>
            <div className="flex items-center border-b pl-2 gap-2">
              {isMulti && (
                <div
                  role="button"
                  tabIndex={0}
                  aria-disabled={allDisabled}
                  onClick={() => {
                    if (allDisabled) return;
                    toggleAllVisible();
                  }}
                  onKeyDown={(e) => {
                    if (allDisabled) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleAllVisible();
                    }
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-none border-r pr-2 h-8 text-sm select-none",
                    "hover:bg-[hsl(var(--primary))] hover:text-white",
                    allDisabled && "opacity-50 pointer-events-none",
                  )}
                  title={allVisibleSelected ? "Deselect visible" : "Select visible"}
                >
                  <Checkbox checked={allVisibleSelected} className="pointer-events-none" />
                  <span className="whitespace-nowrap">All</span>
                </div>
              )}

              <CommandInput
                className="h-8 border-none px-2 py-0"
                placeholder="Search..."
                value={q}
                onValueChange={setQ}
              />
            </div>

            <CommandList className="max-h-[300px]">
              <CommandEmpty>No results found.</CommandEmpty>

              <CommandGroup>
                {filtered.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    value={opt.value}
                    onSelect={() => toggle(opt.value)}
                    className={cn(
                      "hover:bg-[hsl(var(--primary))] hover:!text-white data-[selected=true]:!text-white",
                      "[&_*]:hover:!text-white",
                    )}
                  >
                    {isMulti ? (
                      <Checkbox checked={workingSet.has(opt.value)} className="mr-2 pointer-events-none" />
                    ) : (
                      <Check className={cn("mr-2 h-4 w-4", workingSet.has(opt.value) ? "opacity-100" : "opacity-0")} />
                    )}
                    <span className="text-sm">{opt.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>

          <div className="px-3 py-2 border-t flex justify-end gap-2">
            {isMulti && (
              <Button
                type="button"
                variant="outline"
                className="rounded-none"
                onClick={() => {
                  if (applyMode === "onDone") setDraftArr([]);
                  else setSelected([]);
                }}
                disabled={loading}
              >
                Clear
              </Button>
            )}

            <Button
              type="button"
              className="rounded-none"
              onClick={() => {
                if (applyMode === "onDone") {
                  const next = isMulti ? (draftArr as any) : draftArr[0] || "";
                  setSelected(next);
                }
                setOpen(false);
              }}
            >
              Done
            </Button>
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
}

/* =========================================================
   SmartSelect wrapper
========================================================= */

function BusinessUnitSmartSelect({
  mode,
  opts,
  loading,
  disabled,
  border,
  value,
  onChange,
  className,
}: {
  mode: "multi" | "single";
  opts: Opt[];
  loading: boolean;
  disabled: boolean;
  border: boolean;
  value: string | string[];
  onChange: (v: string | string[]) => void;
  className?: string;
}) {
  const isMulti = mode === "multi";

  return (
    <div className={className}>
      <SmartSelect
        type={isMulti ? "multi" : "single"}
        border
        value={value ?? (isMulti ? [] : "")}
        options={opts.map((o) => ({ label: o.label, value: o.value }))}
        placeholder={loading ? "Loading..." : "Select..."}
        disabled={disabled || loading}
        onChange={(v) => onChange(v as any)}
      />
    </div>
  );
}
