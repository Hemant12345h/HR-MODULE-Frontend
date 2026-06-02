// src/compos/DynamicForms/inputs/LatLongInput.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type LatLongMode = "latitude" | "longitude";

function normalizeLatLongInput(v: any) {
  const src = String(v || "").trim();
  if (!src) return "";

  const cleaned = src.replace(/[^\d.]/g, "");
  if (!cleaned) return "";

  const hasDot = cleaned.includes(".");
  const [leftRaw, rightRaw = ""] = cleaned.split(".");

  const leftDigits = leftRaw.replace(/\D/g, "");
  const rightDigits = rightRaw.replace(/\D/g, "");

  let deg = "";
  let min = "";
  let dec = "";

  if (hasDot) {
    deg = leftDigits.slice(0, 3);
    min = leftDigits.slice(3, 5);
    dec = rightDigits.slice(0, 3);
  } else {
    const all = cleaned.replace(/\D/g, "").slice(0, 8);
    deg = all.slice(0, 3);
    min = all.slice(3, 5);
    dec = all.slice(5, 8);
  }

  if (!deg) return "";
  if (leftDigits.length <= 3 && !min && !dec) return deg;
  if (!min) return `${deg}`;
  if (!dec) return `${deg}°${min}`;

  return `${deg}°${min}.${dec}'`;
}

function finalizeLatLongInput(v: any) {
  const src = String(v || "").trim();
  if (!src) return "";

  const cleaned = src.replace(/[^\d.]/g, "");
  if (!cleaned) return "";

  const hasDot = cleaned.includes(".");
  const [leftRaw, rightRaw = ""] = cleaned.split(".");

  const leftDigits = leftRaw.replace(/\D/g, "");
  const rightDigits = rightRaw.replace(/\D/g, "");

  let deg = "";
  let min = "";
  let dec = "";

  if (hasDot) {
    deg = leftDigits.slice(0, 3);
    min = leftDigits.slice(3, 5);
    dec = rightDigits.slice(0, 3);
  } else {
    const all = cleaned.replace(/\D/g, "").slice(0, 8);
    deg = all.slice(0, 3);
    min = all.slice(3, 5);
    dec = all.slice(5, 8);
  }

  if (!deg) return "";
  if (deg.length < 3) return deg;

  if (!min) return deg;
  if (min.length < 2) return `${deg}°${min}`;

  if (!dec) return `${deg}°${min}`;
  return `${deg}°${min}.${dec.padEnd(3, "0")}'`;
}

function splitBackendValue(src: any) {
  const raw = String(src || "").trim();
  if (!raw) return { text: "", dir: "" };

  const m = raw.match(/^(.+?)\s*([NSEW])$/i);
  if (!m) {
    return {
      text: finalizeLatLongInput(raw),
      dir: "",
    };
  }

  return {
    text: finalizeLatLongInput(m[1]),
    dir: String(m[2] || "").toUpperCase(),
  };
}

function buildFullValue(text: string, dir: string) {
  const t = String(text || "").trim();
  const d = String(dir || "").trim().toUpperCase();
  if (!t && !d) return "";
  return `${t}${d ? d : ""}`;
}

export default function LatLongInput({ field, onChange }: any) {
  const mode: LatLongMode =
    field?.latLongMode === "longitude" ? "longitude" : "latitude";

  const dirOptions = useMemo(
    () =>
      mode === "longitude"
        ? [
            { label: "E", value: "E" },
            { label: "W", value: "W" },
          ]
        : [
            { label: "N", value: "N" },
            { label: "S", value: "S" },
          ],
    [mode],
  );

  const [text, setText] = useState("");
  const [dir, setDir] = useState(mode === "longitude" ? "E" : "N");

  useEffect(() => {
    const parsed = splitBackendValue(field?.value);
    setText(parsed.text || "");
    setDir(
      parsed.dir ||
        field?.direction ||
        (mode === "longitude" ? "E" : "N"),
    );
  }, [field?.value, field?.direction, mode]);

  const push = (nextText: string, nextDir: string) => {
    if (field.readonly) return;

    const payload = {
      text: nextText,
      dir: nextDir,
      value: buildFullValue(nextText, nextDir),
    };

    onChange?.(field.name, payload);
  };

  const handleTextChange = (value: string) => {
    const nextText = normalizeLatLongInput(value);
    setText(nextText);
    push(nextText, dir);
  };

  const handleBlur = () => {
    const nextText = finalizeLatLongInput(text);
    setText(nextText);
    push(nextText, dir);
  };

  const handleDirChange = (value: string) => {
    const nextDir = String(value || "").toUpperCase();
    setDir(nextDir);
    push(text, nextDir);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (field.readonly) return;
    if (field.onKeyDown) {
      field.onKeyDown(e);
      if (e.defaultPrevented) return;
    }

    if (e.key !== "Backspace") return;
    if (!String(text || "").endsWith("'")) return;

    e.preventDefault();

    const cleaned = String(text || "").replace(/[^\d.]/g, "");
    if (!cleaned) return;

    const nextRaw = cleaned.slice(0, -1);
    const nextText = normalizeLatLongInput(nextRaw);

    setText(nextText);
    push(nextText, dir);
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        type="text"
        name={field.name}
        value={text}
        placeholder={field.placeholder || "04455.666"}
        disabled={field.readonly}
        className="border-0 px-1 h-7 placeholder:text-gray-400 placeholder:text-xs bg-transparent focus-visible:ring-0"
        onChange={(e) => handleTextChange(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />

      <div className="w-[72px] shrink-0">
        <Select
          value={dir}
          onValueChange={handleDirChange}
          disabled={field.readonly}
        >
          <SelectTrigger className="h-7 border-0 bg-transparent px-1 shadow-none focus:ring-0">
            <SelectValue placeholder="Dir" />
          </SelectTrigger>
          <SelectContent>
            {dirOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}