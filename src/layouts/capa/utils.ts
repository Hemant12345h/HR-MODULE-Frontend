// src/layouts/tasks/tasks.utils.ts

import { cn } from "@/lib/utils";

export function s(v: any) {
  return String(v ?? "").trim();
}

export function fmtDmy(v: any) {
  const x = s(v);
  if (!x) return "—";

  const d = new Date(x);
  if (Number.isNaN(d.getTime())) return x.slice(0, 10) || "—";

  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function isClosedStatus(status: any) {
  const x = s(status).toUpperCase();
  return x === "CLOSED" || x === "MERGED";
}

export function isOverdue(targetDate: any, status: any) {
  if (!targetDate || isClosedStatus(status)) return false;

  const d = new Date(String(targetDate).slice(0, 10)).getTime();
  const today = new Date(new Date().toISOString().slice(0, 10)).getTime();

  return Number.isFinite(d) && d < today;
}

export function statusLabel(status: any) {
  const x = s(status).toUpperCase();

  if (x === "RAISED") return "Raised";
  if (x === "IN_PROGRESS") return "In Progress";
  if (x === "REQUESTED_CLOSURE") return "Req. Closure";
  if (x === "CLOSED") return "Closed";
  if (x === "MERGED") return "Merged";

  return x || "—";
}

export function statusToneClass(status: any) {
  const x = s(status).toUpperCase();

  if (x === "CLOSED")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/10";

  if (x === "REQUESTED_CLOSURE")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/10";

  if (x === "IN_PROGRESS")
    return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/10";

  if (x === "RAISED")
    return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/10";

  return "border-border text-muted-foreground bg-transparent";
}

export function priorityToneClass(priority: any) {
  const x = s(priority).toUpperCase();

  if (x === "URGENT" || x === "CRITICAL")
    return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/10";

  if (x === "HIGH")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/10";

  if (x === "MEDIUM")
    return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/10";

  if (x === "LOW")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/10";

  return "border-border text-muted-foreground bg-transparent";
}

export function badgeClass(cls: string) {
  return cn(
    "inline-flex items-center border px-2 py-[2px] text-[10px] font-medium whitespace-nowrap rounded-none",
    cls,
  );
}