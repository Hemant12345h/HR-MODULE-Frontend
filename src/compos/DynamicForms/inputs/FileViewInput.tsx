// erp-frontend/src/compos/DynamicForms/inputs/FileViewInput.tsx
"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import SmartDrawer from "@/compos/other/SmartDrawer";
import PdfViewer from "@/compos/other/PdfViewer";
import IconButton from "@/compos/other/IconButton";

const FILES_BASE = String((import.meta as any).env?.VITE_FILES_BASE_URL || "").trim();

function isPdf(url?: string | null) {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return clean.endsWith(".pdf");
}

function joinBase(base: string, rel: string) {
  const b = String(base || "").replace(/\/+$/, "");
  const r = String(rel || "").replace(/^\/+/, "");
  return `${b}/${r}`;
}

// ✅ treat blob/data as absolute too
function isAbsUrl(u: string) {
  return /^(https?:\/\/|blob:|data:)/i.test(u);
}

function normalizeUrl(u: string | null) {
  const s = String(u || "").trim();
  if (!s) return null;

  // ✅ keep blob/data as-is (DON'T prefix FILES_BASE)
  if (isAbsUrl(s)) return s;

  if (FILES_BASE) return joinBase(FILES_BASE, s);

  return s;
}

export default function FileViewInput({ field, onChange }: any) {
  const [blobUrl, setBlobUrl] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);

  // ✅ support File OR {file: File}
  const pickedFile: File | null =
    (typeof File !== "undefined" && field?.value instanceof File && field.value) ||
    (typeof File !== "undefined" && field?.value?.file instanceof File ? field.value.file : null);

  // If user picked a File, create a temporary preview URL
  React.useEffect(() => {
    if (pickedFile) {
      const u = URL.createObjectURL(pickedFile);
      setBlobUrl(u);
      return () => URL.revokeObjectURL(u);
    }
    setBlobUrl(null);
  }, [pickedFile]);

  // Support: string url, {url}, or File / {file}
  const rawUrl =
    typeof field?.value === "string"
      ? field.value
      : field?.value?.url
      ? field.value.url
      : pickedFile
      ? blobUrl
      : null;

  const url = normalizeUrl(rawUrl);

  const chkName = `chk${field.name}`;

  const keepChecked = typeof field?.[chkName] === "boolean" ? field[chkName] : !!url;

  const handleView = () => {
    if (!url) return;

    if (!isPdf(url) && field?.forcePdfViewer !== true) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    setOpen(true);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Input
          type="file"
          accept={field.accept ?? "*/*"}
          disabled={field.readonly}
          className="border-0 px-0 bg-transparent focus-visible:ring-0"
          onChange={
            field.readonly
              ? undefined
              : (e) => {
                  const file = e.target.files?.[0] ?? null;
                  onChange?.(field.name, file);
                  onChange?.(chkName, true);
                }
          }
        />

        {url ? (
          <div className="flex items-center gap-2">
            <IconButton onClick={handleView} title="View" disabled={!keepChecked} className="rounded-none">
              <ExternalLink className="w-3 h-3" />
            </IconButton>

            {!field.readonly ? (
              <div className="flex items-center gap-2" title="Uncheck to Remove Uploaded File">
                <Checkbox
                  checked={keepChecked}
                  onCheckedChange={(v: any) => {
                    const next = v === true;
                    onChange?.(chkName, next);
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <SmartDrawer
        open={open}
        onOpenChange={setOpen}
        side="right"
        width={980}
        title=""
        subtitle=""
        className="z-[9999]"
      >
        <PdfViewer
          title={field.viewTitle ?? field.label ?? "Document"}
          subtitle={field.viewSubtitle ?? ""}
          src={url ?? undefined}
          onClose={() => setOpen(false)}
          allowOpenExternal
        />
      </SmartDrawer>
    </>
  );
}
