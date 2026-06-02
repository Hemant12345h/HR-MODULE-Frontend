// src/compos/scope/VesselSelector.tsx
"use client";

import * as React from "react";
import { Ship, Check } from "lucide-react";
import { toast } from "react-toastify";

import { cn } from "@/lib/utils";
import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import SmartSelect from "@/compos/other/SmartSelect";

type DropdownOptionDTO = { value: string; label: string; code?: string };

type DropdownsDTO = {
  dropdowns: Record<string, DropdownOptionDTO[]>;
  missing_keys?: string[];
  empty_keys?: string[];
};

type Opt = { value: string; label: string; code?: string };

type Status = "active" | "inactive" | "all";
type ApplyMode = "instant" | "onDone";

const API_PREFIX = "/vms/common";
const MASTER_KEY = "vessels";

let _cache = new Map<string, { list: Opt[]; missing: string[]; empty: string[] }>();
let _inflight = new Map<
  string,
  Promise<{ list: Opt[]; missing: string[]; empty: string[] }>
>();

function normArr(v: string | string[] | undefined | null): string[] {
  const a = Array.isArray(v) ? v : v ? [String(v)] : [];
  return a.map((x) => String(x).trim()).filter(Boolean);
}

function cacheKey(status: Status, buIds: string[]) {
  const buKey = [...buIds].sort().join(",");
  return `${status}::${buKey}`;
}

async function fetchVessels(status: Status, businessUnitIds: string[]) {
  const buIds = businessUnitIds.map(String).filter(Boolean);
  const key = cacheKey(status, buIds);

  if (_cache.has(key)) return _cache.get(key)!;
  if (_inflight.has(key)) return _inflight.get(key)!;

  const p = (async () => {
    try {
      const qs = new URLSearchParams();
      qs.set("keys", MASTER_KEY);
      qs.set("status", status);
      qs.set("business_unit_ids", buIds.join(","));

      const res = await reactHttp.get(`${API_PREFIX}/dropdowns?${qs.toString()}`);
      const dto = unwrapNode<DropdownsDTO>(res as any);

      const list = Array.isArray(dto?.dropdowns?.[MASTER_KEY])
        ? dto.dropdowns[MASTER_KEY].map((x) => ({
            value: x.value,
            code: x.code,
            label: x.code ? `${x.code} — ${x.label}` : x.label,
          }))
        : [];

      const missing = Array.isArray(dto?.missing_keys) ? dto.missing_keys : [];
      const empty = Array.isArray(dto?.empty_keys) ? dto.empty_keys : [];

      const out = { list, missing, empty };

      _cache.set(key, out);
      return out;
    } catch (e) {
      throw new Error(nodeApiErrMsg(e));
    } finally {
      _inflight.delete(key);
    }
  })();

  _inflight.set(key, p);
  return p;
}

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

function toneClass(selCount: number, total: number) {
  if (!total || selCount === 0) {
    return "bg-orange-600 border-orange-600 hover:bg-orange-700 hover:border-orange-700";
  }

  if (selCount >= total) {
    return "bg-green-600 border-green-600 hover:bg-green-700 hover:border-green-700";
  }

  return "bg-blue-600 border-blue-600 hover:bg-blue-700 hover:border-blue-700";
}

export default function VesselSelector({
  businessUnitValue,

  variant = "icon",
  mode = "multi",
  className,
  disabled,

  border = false,
  applyMode = "onDone",

  autoPickFirst = true,
  selectAllOnLoad = false,

  status = "active",

  value,
  onChange,

  persist = "none",
  storageKey = "app.scope.vessels",

  onStateChange,
  onLabelChange,
  pruneOnBuChange = true,
}: {
  businessUnitValue?: string | string[];

  variant?: "icon" | "select";
  mode?: "multi" | "single";
  className?: string;
  disabled?: boolean;

  border?: boolean;
  applyMode?: ApplyMode;

  autoPickFirst?: boolean;
  selectAllOnLoad?: boolean;

  status?: Status;

  value?: string | string[];
  onChange?: (v: string | string[]) => void;

  persist?: "none" | "local";
  storageKey?: string;

  onStateChange?: (s: {
    loading: boolean;
    error?: string;
    missing?: boolean;
    empty?: boolean;
  }) => void;

  onLabelChange?: (s: {
    labels: string[];
    label: string;
    selected: Opt[];
  }) => void;

  pruneOnBuChange?: boolean;
}) {
  const isMulti = mode === "multi";
  const isControlled = value !== undefined;

  const buArr = React.useMemo(() => normArr(businessUnitValue), [businessUnitValue]);
  const hasBU = buArr.length > 0;

  const buKey = React.useMemo(() => [...buArr].sort().join(","), [buArr.join(",")]);

  const [opts, setOpts] = React.useState<Opt[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState<string>("");

  const [persisted, setPersisted] = useLocalStorageValue<any>(
    storageKey,
    persist === "local" && !isControlled,
    isMulti ? ([] as string[]) : "",
  );

  const selected = (isControlled ? value : persisted) as any;

  const selectedArr: string[] = Array.isArray(selected)
    ? selected
    : selected
      ? [String(selected)]
      : [];

  const selectedSet = React.useMemo(() => new Set(selectedArr), [selectedArr]);

  const selectedOpts = React.useMemo(
    () => opts.filter((o) => selectedSet.has(o.value)),
    [opts, selectedSet],
  );

  const selectedLabels = React.useMemo(
    () => selectedOpts.map((o) => o.label),
    [selectedOpts],
  );

  const selectedLabel = React.useMemo(() => {
    if (!selectedLabels.length) return "";
    if (selectedLabels.length === 1) return selectedLabels[0];
    return `Multiple (${selectedLabels.length})`;
  }, [selectedLabels]);

  React.useEffect(() => {
    onLabelChange?.({
      labels: selectedLabels,
      label: selectedLabel,
      selected: selectedOpts,
    });
  }, [onLabelChange, selectedLabel, selectedLabels.join("|"), selectedOpts]);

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
      setErr("");

      if (!hasBU) {
        setOpts([]);
        setLoading(false);
        onStateChange?.({ loading: false, empty: true });
        return;
      }

      setLoading(true);
      onStateChange?.({ loading: true });

      try {
        const res = await fetchVessels(status, buArr);

        const missing = res.missing.includes(MASTER_KEY);
        const empty = res.empty.includes(MASTER_KEY) || res.list.length === 0;

        if (!alive) return;

        setOpts(res.list);
        setLoading(false);
        onStateChange?.({ loading: false, missing, empty });

        if (missing) toast.error(`Dropdown missing: ${MASTER_KEY}`);
        if (empty) toast.error("No vessels for selected BU");
      } catch (e: any) {
        if (!alive) return;

        const msg = e?.message || "Failed to load vessels";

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
  }, [status, hasBU, buArr.join(","), onStateChange]);

  React.useEffect(() => {
    if (!pruneOnBuChange) return;
    if (loading) return;

    if (!hasBU) {
      if (selectedArr.length) setSelected(isMulti ? [] : "");
      return;
    }

    const allowed = new Set(opts.map((o) => o.value));

    if (!allowed.size) {
      if (selectedArr.length) setSelected(isMulti ? [] : "");
      return;
    }

    const kept = selectedArr.filter((v) => allowed.has(v));

    if (isMulti) {
      if (kept.length !== selectedArr.length) setSelected(kept);
    } else {
      const next = kept[0] || "";
      if (next !== (selectedArr[0] || "")) setSelected(next);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.map((o) => o.value).join(","), hasBU, pruneOnBuChange, loading]);

  const didAutoPickRef = React.useRef(false);

  React.useEffect(() => {
    didAutoPickRef.current = false;
  }, [buKey, status, mode, selectAllOnLoad]);

  const optsKey = React.useMemo(() => opts.map((o) => o.value).join(","), [opts]);

  React.useEffect(() => {
    if (!onChange) return;
    if (!hasBU) return;
    if (disabled) return;
    if (loading || err) return;
    if (!opts.length) return;
    if (selectedArr.length) return;
    if (didAutoPickRef.current) return;

    if (selectAllOnLoad && isMulti) {
      didAutoPickRef.current = true;
      setSelected(opts.map((o) => o.value));
      return;
    }

    if (autoPickFirst) {
      didAutoPickRef.current = true;

      const first = String(opts[0]?.value || "");
      if (!first) return;

      setSelected(isMulti ? [first] : first);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectAllOnLoad,
    autoPickFirst,
    hasBU,
    disabled,
    loading,
    err,
    optsKey,
    selectedArr.join(","),
    isMulti,
    onChange,
  ]);

  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");

  const [draftArr, setDraftArr] = React.useState<string[]>(selectedArr);

  React.useEffect(() => {
    if (!open) return;
    if (applyMode !== "onDone") return;

    setDraftArr(selectedArr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, applyMode, selectedArr.join(",")]);

  if (variant === "select") {
    return (
      <VesselSmartSelect
        mode={mode}
        opts={opts}
        loading={loading}
        disabled={!!disabled || !!err || !hasBU}
        border={border}
        value={selected}
        onChange={setSelected}
        className={className}
        placeholder={!hasBU ? "Select Business Unit first" : undefined}
      />
    );
  }

  const hardDisabled = !!disabled || !!err || !hasBU;

  const workingArr = applyMode === "onDone" ? draftArr : selectedArr;
  const workingSet = React.useMemo(() => new Set(workingArr), [workingArr]);

  const filtered = React.useMemo(() => {
    const s = q.trim().toLowerCase();

    if (!s) return opts;

    return opts.filter((o) => o.label.toLowerCase().includes(s));
  }, [opts, q]);

  const visibleValues = filtered.map((o) => o.value);

  const allVisibleSelected =
    isMulti &&
    visibleValues.length > 0 &&
    visibleValues.every((v) => workingSet.has(v));

  const toggle = (val: string) => {
    if (hardDisabled || loading) return;

    if (applyMode === "onDone") {
      if (!isMulti) {
        setDraftArr([val]);
        return;
      }

      setDraftArr((prev) =>
        prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val],
      );

      return;
    }

    if (!isMulti) {
      setSelected(val);
      setOpen(false);
      return;
    }

    const next = selectedSet.has(val)
      ? selectedArr.filter((x) => x !== val)
      : [...selectedArr, val];

    setSelected(next);
  };

  const toggleAllVisible = () => {
    if (!isMulti) return;
    if (hardDisabled || loading) return;
    if (!visibleValues.length) return;

    if (applyMode === "onDone") {
      setDraftArr((prev) => {
        if (allVisibleSelected) {
          return prev.filter((x) => !visibleValues.includes(x));
        }

        return Array.from(new Set([...prev, ...visibleValues]));
      });

      return;
    }

    if (allVisibleSelected) {
      setSelected(selectedArr.filter((x) => !visibleValues.includes(x)));
    } else {
      setSelected(Array.from(new Set([...selectedArr, ...visibleValues])));
    }
  };

  const btnTitle = isMulti
    ? `VSL: ${selectedArr.length}/${opts.length}`
    : `VSL: ${selectedArr[0] ? "Selected" : "None"}`;

  return (
    <Popover open={open} onOpenChange={(v) => (!hardDisabled ? setOpen(v) : null)}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon"
          title={btnTitle}
          disabled={hardDisabled}
          className={cn(
            "rounded-none border text-white h-9 w-9",
            toneClass(
              isMulti ? selectedArr.length : selectedArr[0] ? 1 : 0,
              opts.length,
            ),
            className,
          )}
        >
          <Ship size={18} />
        </Button>
      </PopoverTrigger>

      {!hardDisabled && (
        <PopoverContent align="end" className="rounded-none p-0 w-[420px]">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div className="text-sm font-medium">Vessels</div>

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
                <button
                  type="button"
                  onClick={toggleAllVisible}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-none border-r pr-2 h-8 text-sm",
                    "hover:bg-[hsl(var(--primary))] hover:text-white",
                  )}
                  title={allVisibleSelected ? "Deselect visible" : "Select visible"}
                  disabled={!visibleValues.length || loading}
                >
                  <Checkbox checked={allVisibleSelected} />
                  <span className="whitespace-nowrap">All</span>
                </button>
              )}

              <CommandInput
                className="h-8 border-none px-2 py-0"
                placeholder="Search vessel..."
                value={q}
                onValueChange={setQ}
              />
            </div>

            <CommandList className="max-h-[320px]">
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
                      <Checkbox checked={workingSet.has(opt.value)} className="mr-2" />
                    ) : (
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          workingSet.has(opt.value) ? "opacity-100" : "opacity-0",
                        )}
                      />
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

function VesselSmartSelect({
  mode,
  opts,
  loading,
  disabled,
  border,
  value,
  onChange,
  className,
  placeholder,
}: {
  mode: "multi" | "single";
  opts: Opt[];
  loading: boolean;
  disabled: boolean;
  border: boolean;
  value: string | string[];
  onChange: (v: string | string[]) => void;
  className?: string;
  placeholder?: string;
}) {
  const isMulti = mode === "multi";

  return (
    <div className={className}>
      <SmartSelect
        type={isMulti ? "multi" : "single"}
        value={value ?? (isMulti ? [] : "")}
        options={opts.map((o) => ({ label: o.label, value: o.value }))}
        border={border}
        placeholder={placeholder ?? (loading ? "Loading..." : "Select...")}
        disabled={disabled || loading}
        onChange={(v) => onChange(v as any)}
      />
    </div>
  );
}