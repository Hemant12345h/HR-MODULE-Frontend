// src\store\pillTones.ts

/**
 * Common pill tone mapper.
 * - Works for status pills AND priority badges (high/medium/low/urgent...).
 * - Always returns Tailwind class string (border/text/bg/hover).
 */
export function pillToneCommon(s: string) {
  const v = String(s || "").trim().toLowerCase();

  // ---- STATUS: approval style ----
  if (v === "approved" || v === "active" || v === "valid" || v === "success")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5 hover:bg-green-500/10 hover:text-green-800!important";

  if (v === "pending" || v === "in-review" || v === "review" || v === "waiting" || v === "expired")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5 hover:bg-amber-500/10  hover:text-amber-800!important";

  if (v === "rejected" || v === "inactive" || v === "failed" || v === "error" || v === "expiring")
    return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5 hover:bg-red-500/10 hover:text-red-800!important";

  if (v === "draft")
    return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5 hover:bg-sky-500/10 hover:text-sky-800!important";

  // ---- MVCP-ish statuses (safe extra) ----
  if (v === "open" || v === "new")
    return "border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10";

  if (v === "closed" || v === "resolved" || v === "done" || v === "completed")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5 hover:bg-green-500/10";

  if (v === "cancelled" || v === "canceled")
    return "border-zinc-500 text-zinc-600 dark:text-zinc-300 bg-zinc-500/5 hover:bg-zinc-500/10";

  // ---- PRIORITY ----
  // urgent / critical / high => red
  if (v === "urgent" || v === "critical" || v === "p0" || v === "high")
    return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/10 hover:bg-red-500/15";

  // medium / normal => amber
  if (v === "medium" || v === "normal" || v === "p1")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/15";

  // low => green
  if (v === "low" || v === "p2")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/10 hover:bg-green-500/15";

  // ---- FALLBACK ----
  return "border-border text-muted-foreground bg-[hsl(var(--card))] hover:border-[hsl(var(--primary))]";
}

/**
 * Optional helper: base pill button styling to use everywhere.
 */
export function pillBaseClass(active?: boolean) {
  return [
    "btn-pressable h-7 px-2 border text-[11px] inline-flex items-center gap-1 rounded-none select-none",
    active ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10" : "",
  ]
    .filter(Boolean)
    .join(" ");
}


export const crewStatusToneMap: Record<string, string> = {
  available: "border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10",
  onboard: "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/10",
  standby: "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/10",
  on_leave: "border-violet-600 text-violet-700 dark:text-violet-400 bg-violet-500/10",
  medical_hold: "border-rose-600 text-rose-700 dark:text-rose-400 bg-rose-500/10",
  suspended: "border-red-600 text-red-700 dark:text-red-400 bg-red-500/10",
  inactive: "border-zinc-600 text-zinc-700 dark:text-zinc-400 bg-zinc-500/10",
};
