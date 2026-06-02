// src/utils/filevalue.ts

export type FileLikeObject = {
  url?: string | null;
  storage_key?: string | null;
  storageKey?: string | null;
  path?: string | null;
  [key: string]: any;
};

export type FileLikeValue = string | FileLikeObject | null | undefined;

function cleanBase(v?: string | null) {
  return String(v || "")
    .trim()
    .replace(/\/+$/, "");
}

export function toFileUrl(
  value: string,
  opts?: {
    baseUrl?: string | null;
  },
): string {
  const s = String(value || "").trim();
  if (!s) return "";
  if (/^(https?:\/\/|blob:|data:)/i.test(s)) return s;

  const base = cleanBase(
    opts?.baseUrl ??
      import.meta.env.VITE_FILES_BASE_URL ??
      import.meta.env.VITE_UPLOADS_BASE_URL ??
      "",
  );

  const path = s.startsWith("/") ? s : `/${s}`;
  return base ? `${base}${path}` : path;
}

export function normalizeFileValue<T extends FileLikeValue>(
  value: T,
  opts?: {
    baseUrl?: string | null;
  },
): T {
  if (!value) return value;

  if (typeof value === "string") {
    return toFileUrl(value, opts) as T;
  }

  const obj = value as FileLikeObject;

  const raw =
    obj.url ||
    obj.storage_key ||
    obj.storageKey ||
    obj.path ||
    "";

  if (!raw) return value;

  return {
    ...obj,
    url: toFileUrl(String(raw), opts),
  } as T;
}