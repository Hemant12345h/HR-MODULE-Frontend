// src/compos/other/ConfirmToast.tsx
"use client";

/* eslint-disable react-refresh/only-export-components */

import React, { useMemo, useState } from "react";
import { toast, type ToastOptions, type ToastContentProps } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";

type ConfirmData = {
  remarks?: string;
  date?: string;
};

type ExtraAction = {
  label: string;
  variant?: "default" | "outline" | "destructive" | "secondary" | "ghost" | "link";
  disabled?: boolean;
  onClick: (data?: ConfirmData) => void | Promise<void>;
};

type ConfirmOptions = {
  message: string;
  title?: string;
  yesLabel?: string;
  noLabel?: string;

  date?: {
    enabled?: boolean;
    label?: string;
    value?: string;
    min?: string;
    max?: string;
    required?: boolean;
  };

  remarks?: {
    enabled?: boolean;
    label?: string;
    placeholder?: string;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    rows?: number;
    helperText?: string;
  };

  extraActions?: ExtraAction[];

  onYes: (data?: ConfirmData) => void | Promise<void>;
  onNo?: () => void;
  toastOptions?: ToastOptions;
};

type ConfirmToastContentProps = ConfirmOptions & ToastContentProps;

function ConfirmToastContent({
  message,
  title = "Please Confirm",
  yesLabel = "Yes",
  noLabel = "No",
  remarks,
  date,
  extraActions = [],
  onYes,
  onNo,
  closeToast,
}: ConfirmToastContentProps) {
  const { theme } = useAppTheme();

  const dateCfg = useMemo(() => {
    const d = date ?? {};
    return {
      enabled: d.enabled ?? false,
      label: d.label ?? "Date",
      value: d.value ?? "",
      min: d.min ?? "",
      max: d.max ?? "",
      required: d.required ?? false,
    };
  }, [date]);

  const remarksCfg = useMemo(() => {
    const c = remarks ?? {};
    return {
      enabled: c.enabled ?? false,
      label: c.label ?? "Remarks",
      placeholder: c.placeholder ?? "Enter remarks...",
      required: c.required ?? false,
      minLength: c.minLength ?? 0,
      maxLength: c.maxLength ?? 500,
      rows: c.rows ?? 3,
      helperText: c.helperText ?? "",
    };
  }, [remarks]);

  const [text, setText] = useState("");
  const [dateVal, setDateVal] = useState(() => dateCfg.value);
  const [touched, setTouched] = useState(false);
  const [busyKey, setBusyKey] = useState("");

  const trimmed = text.trim();

  const invalid =
    (remarksCfg.enabled &&
      remarksCfg.required &&
      (!trimmed || trimmed.length < remarksCfg.minLength)) ||
    (dateCfg.enabled && dateCfg.required && !dateVal);

  const data: ConfirmData = {
    remarks: remarksCfg.enabled ? trimmed : undefined,
    date: dateCfg.enabled ? dateVal : undefined,
  };

  async function runAction(key: string, fn: (data?: ConfirmData) => void | Promise<void>) {
    setTouched(true);
    if (invalid) return;

    setBusyKey(key);
    try {
      await fn(data);
      closeToast?.();
    } finally {
      setBusyKey("");
    }
  }

  return (
    <div
      data-theme={theme}
      className="space-y-3 w-full rounded-md border bg-[hsl(var(--card))] p-3 shadow-lg"
    >
      <div className="font-semibold text-sm">{title}</div>
      <div className="text-sm">{message}</div>

      {dateCfg.enabled ? (
        <div className="space-y-1">
          <div className="text-[11px] text-muted-foreground">
            {dateCfg.label}
            {dateCfg.required ? <span className="text-destructive"> *</span> : null}
          </div>

          <input
            type="date"
            value={dateVal}
            min={dateCfg.min || undefined}
            max={dateCfg.max || undefined}
            onChange={(e) => setDateVal(e.target.value)}
            onBlur={() => setTouched(true)}
            className="h-9 w-full rounded-none border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm text-[hsl(var(--foreground))]"
          />

          {dateCfg.required && touched && !dateVal ? (
            <div className="text-[10px] text-destructive">Date is required.</div>
          ) : null}
        </div>
      ) : null}

      {remarksCfg.enabled ? (
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>
              {remarksCfg.label}
              {remarksCfg.required ? <span className="text-destructive"> *</span> : null}
            </span>
            <span>
              {text.length}/{remarksCfg.maxLength}
            </span>
          </div>

          <Textarea
            value={text}
            placeholder={remarksCfg.placeholder}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => setTouched(true)}
            maxLength={remarksCfg.maxLength}
            rows={remarksCfg.rows}
          />

          {remarksCfg.helperText ? (
            <div className="text-[10px] text-muted-foreground">
              {remarksCfg.helperText}
            </div>
          ) : null}

          {remarksCfg.required &&
          touched &&
          (!trimmed || trimmed.length < remarksCfg.minLength) ? (
            <div className="text-[10px] text-destructive">
              {remarksCfg.minLength > 0
                ? `Minimum ${remarksCfg.minLength} characters required`
                : "Remarks required"}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex justify-end gap-2 pt-2 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          disabled={!!busyKey}
          onClick={() => {
            onNo?.();
            closeToast?.();
          }}
        >
          {noLabel}
        </Button>

        {extraActions.map((a, idx) => (
          <Button
            key={`${a.label}_${idx}`}
            variant={a.variant || "outline"}
            size="sm"
            disabled={!!busyKey || !!a.disabled || invalid}
            onClick={() => runAction(`extra_${idx}`, a.onClick)}
          >
            {busyKey === `extra_${idx}` ? "Processing..." : a.label}
          </Button>
        ))}

        <Button
          size="sm"
          disabled={!!busyKey || invalid}
          onClick={() => runAction("yes", onYes)}
        >
          {busyKey === "yes" ? "Processing..." : yesLabel}
        </Button>
      </div>
    </div>
  );
}

export function showConfirmToast(options: ConfirmOptions) {
  const { toastOptions, ...rest } = options;

  toast((toastProps) => <ConfirmToastContent {...toastProps} {...rest} />, {
    autoClose: false,
    closeOnClick: false,
    closeButton: false,
    draggable: false,
    position: "top-center",
    style: { zIndex: 999999, ...(toastOptions?.style || {}) },
    className: cn("!z-[999999]", toastOptions?.className || ""),
    ...toastOptions,
  });
}