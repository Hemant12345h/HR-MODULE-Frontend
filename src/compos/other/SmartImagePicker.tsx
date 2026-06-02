// src/compos/other/SmartImagePicker.tsx
"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Upload, X, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

export type ImageValue = string | File;

export interface SmartImagePickerProps {
  label?: string;
  value?: ImageValue[] | ImageValue | null;
  max?: number;
  disabled?: boolean;
  avatarMode?: boolean;
  className?: string;
  onChange?: (images: ImageValue[]) => void; // File(s) or existing string key/url
}

const FILES_BASE = (import.meta.env.VITE_FILES_BASE_URL || "")
  .toString()
  .trim()
  .replace(/\/+$/, "");

function toArray(v: SmartImagePickerProps["value"]): ImageValue[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  return [v].filter(Boolean);
}

function isAbsOrPreviewUrl(s: string) {
  return /^(https?:\/\/|data:|blob:)/i.test(s);
}

function toPreviewSrc(raw: ImageValue) {
  if (raw instanceof File) return URL.createObjectURL(raw);
  const s = String(raw);
  if (isAbsOrPreviewUrl(s)) return s;
  if (!FILES_BASE) return s;
  return `${FILES_BASE}/${s.replace(/^\/+/, "")}`;
}

export default function SmartImagePicker({
  label = "Upload Image",
  value = null,
  max = 1,
  disabled = false,
  avatarMode = false,
  className,
  onChange,
}: SmartImagePickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const rawList = useMemo(() => toArray(value), [value]);
  const singleMode = max === 1;

  const previewList = useMemo(() => rawList.map(toPreviewSrc), [rawList]);

  useEffect(() => {
    return () => {
      previewList.forEach((src) => {
        if (src.startsWith("blob:")) URL.revokeObjectURL(src);
      });
    };
  }, [previewList]);

  const hasImage = previewList.length > 0;

  const pick = () => {
    if (disabled) return;
    fileRef.current?.click();
  };

  const clear = () => {
    if (disabled) return;
    onChange?.([]);
  };

  const removeAt = (idx: number) => {
    if (disabled) return;
    const next = rawList.filter((_, i) => i !== idx);
    onChange?.(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    const files = Array.from(e.target.files || []).filter(Boolean);
    if (!files.length) return;

    const next = singleMode
      ? [files[0]].filter(Boolean)
      : [...rawList, ...files].slice(0, max);

    onChange?.(next);

    if (fileRef.current) fileRef.current.value = "";
    e.target.value = "";
  };

  const singleBoxCls = cn(
    "relative w-full max-w-[220px] aspect-square border bg-[hsl(var(--muted))]",
    avatarMode && "rounded-full overflow-hidden",
    className,
  );

  const multiTileCls = cn(
    "relative aspect-square border overflow-hidden",
    avatarMode && "rounded-full",
    className,
  );

  const multiAddCls = cn(
    "aspect-square border border-dashed flex flex-col items-center justify-center bg-[hsl(var(--muted))] hover:opacity-90",
    avatarMode && "rounded-full",
    className,
  );

  return (
    <div className="w-auto">
      {!avatarMode && (
        <p className="text-sm font-medium text-[hsl(var(--foreground))]">{label}</p>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple={!singleMode}
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled}
      />

      {singleMode ? (
        <div className={singleBoxCls}>
          {!hasImage ? (
            <button
              type="button"
              disabled={disabled}
              onClick={pick}
              className={cn(
                "w-full h-full flex flex-col items-center justify-center gap-1",
                disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:opacity-90",
              )}
            >
              <Upload className="opacity-80" />
              <span className="text-xs">Add Image</span>
            </button>
          ) : (
            <>
              <img src={previewList[0]} alt="selected" className="w-full h-full object-cover" />

              {!disabled && (
                <>
                  <button
                    type="button"
                    onClick={clear}
                    className="absolute top-2 right-2 p-1 bg-red-600 text-white"
                    aria-label="Clear image"
                    title="Clear"
                  >
                    <X size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={pick}
                    className="absolute bottom-2 right-2 p-1 bg-black/70 text-white"
                    aria-label="Edit image"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                </>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {previewList.map((src, idx) => (
            <div key={`${idx}-${src.slice(0, 18)}`} className={multiTileCls}>
              <img src={src} alt={`selected-${idx + 1}`} className="w-full h-full object-cover" />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  className="absolute top-2 right-2 p-1 bg-red-600 text-white"
                  aria-label="Remove image"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}

          {previewList.length < max && !disabled && (
            <button type="button" onClick={pick} className={multiAddCls}>
              <Upload />
              <span className="text-xs mt-1">Add Image</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}