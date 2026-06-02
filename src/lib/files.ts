const FILES_BASE = (import.meta.env.VITE_FILES_BASE_URL || "")
  .toString()
  .trim()
  .replace(/\/+$/, "");

export function isPreviewOrAbsUrl(s?: string | null) {
  return !!s && /^(https?:\/\/|data:|blob:)/i.test(s);
}

export function joinFileUrl(file?: string | null) {
  if (!file) return "";
  if (isPreviewOrAbsUrl(file)) return file; // ✅ keep http/data/blob as-is
  if (!FILES_BASE) return file; // fallback
  const clean = String(file).replace(/^\/+/, "");
  return `${FILES_BASE}/${clean}`;
}

// If backend expects just filename/path, strip FILES_BASE from absolute urls.
// Keeps data:/blob:/http(s) that are NOT from FILES_BASE unchanged.
export function stripFileUrl(v?: string | null) {
  if (!v) return "";
  if (isPreviewOrAbsUrl(v) && !v.startsWith(FILES_BASE + "/")) return v; // keep external/data/blob
  if (!FILES_BASE) return v;
  if (v.startsWith(FILES_BASE + "/")) return v.slice((FILES_BASE + "/").length);
  return v;
}
