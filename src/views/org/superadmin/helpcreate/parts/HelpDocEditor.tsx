// src\views\org\superadmin\helpcontent\parts\HelpDocEditor.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import LoaderCentered from "@/compos/other/LoaderCentered";
import SmartDrawer from "@/compos/other/SmartDrawer";
import PaginatedA4 from "@/compos/other/LexicalPaginatedA4";
import LexicalPlaygroundEditor from "@/components/lexical-playground/LexicalEditorPlayground";
import { uploadDmsImage } from "@/views/dms/files/dmsFiles.api";
import { FileText } from "lucide-react";

import { createDocument, getDocument, renewDocument, updateDocument } from "../api";
import type { EditorMode, HelpTopicRow } from "../types";

const EMPTY_EDITOR_JSON = {
  root: {
    type: "root",
    version: 1,
    indent: 0,
    format: "",
    direction: null,
    children: [
      {
        type: "paragraph",
        version: 1,
        indent: 0,
        format: "",
        direction: null,
        children: [],
      },
    ],
  },
};

function safeJsonParse(v: any, fallback: any) {
  try {
    if (v == null) return fallback;
    if (typeof v === "object") return v;
    const s = String(v || "").trim();
    if (!s) return fallback;
    return JSON.parse(s);
  } catch {
    return fallback;
  }
}

export default function HelpDocEditor({
  open,
  mode,
  topic,
  helpDocUuid,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: EditorMode;
  topic: HelpTopicRow | null;
  helpDocUuid: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [editorJson, setEditorJson] = useState<any>(EMPTY_EDITOR_JSON);
  const [editorMountKey, setEditorMountKey] = useState(0);

  const isView = mode === "view";

  useEffect(() => {
    if (!open) return;

    (async () => {
      setPreviewOpen(false);
      setLoading(true);
      try {
        if (mode === "create") {
          setTitle("");
          setSubtitle("");
          setEditorJson(EMPTY_EDITOR_JSON);
          setEditorMountKey((k) => k + 1);
          return;
        }

        const u = String(helpDocUuid || "").trim();
        if (!u) throw new Error("help_doc_uuid missing");

        const dto = await getDocument(u);
        const parsed = safeJsonParse(dto.payload_text, EMPTY_EDITOR_JSON);

        setTitle(String(dto.title || ""));
        setSubtitle(String(dto.subtitle || ""));
        setEditorJson(parsed);
        setEditorMountKey((k) => k + 1);
      } catch (e: any) {
        toast.error(e?.message || "Load failed");
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [open, mode, helpDocUuid, onClose]);

  const payloadText = useMemo(
    () => JSON.stringify(editorJson || EMPTY_EDITOR_JSON),
    [editorJson]
  );

  const validate = () => {
    if (!topic?.menu_code) return "Topic missing";
    if (!String(title || "").trim()) return "Title required";
    if (!payloadText) return "Content required";
    return "";
  };

  const save = async (action: "save_draft" | "submit") => {
    const err = validate();
    if (err) return toast.error(err);
    if (isView) return;

    setSaving(true);
    try {
      const payload = {
        menu_code: String(topic?.menu_code || ""),
        title: String(title || "").trim(),
        subtitle: String(subtitle || "").trim(),
        payload_text: payloadText,
        action,
      };

      if (mode === "create") {
        await createDocument(payload);
      } else if (mode === "edit") {
        const u = String(helpDocUuid || "").trim();
        if (!u) throw new Error("help_doc_uuid missing");
        await updateDocument(u, payload);
      } else if (mode === "renew") {
        const u = String(helpDocUuid || "").trim();
        if (!u) throw new Error("help_doc_uuid missing");
        await renewDocument(u, payload);
      }

      toast.success(action === "submit" ? "Submitted" : "Saved as draft");
      onSaved();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (isView) {
    return (
      <div className="w-full h-full flex flex-col min-h-0 bg-[hsl(var(--background))] overflow-hidden">
        {loading ? <LoaderCentered overlay opacity={0.6} /> : null}

        <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={onClose}
          >
            Close
          </Button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto">
          {!loading ? (
            <SmartDrawer
              open
              onOpenChange={(v) => {
                if (!v) onClose();
              }}
              title="Document Preview"
              subtitle="Best fit-A4"
              width={800}
            >
              <div className="w-full h-full px-4 overflow-auto">
                <PaginatedA4 className="overflow-hidden">
                  <LexicalPlaygroundEditor
                    key={`view:${mode}:${helpDocUuid || "new"}:${editorMountKey}`}
                    initialValue={editorJson}
                    onChange={() => {}}
                    uploadImage={uploadDmsImage}
                    readOnly
                  />
                </PaginatedA4>
              </div>
            </SmartDrawer>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[hsl(var(--background))] overflow-hidden">
      {loading || saving ? <LoaderCentered overlay opacity={0.6} /> : null}

      <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold truncate">
            {topic?.topic_label || topic?.menu_code || "Help Document"}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            {mode.toUpperCase()} • Topic: {topic?.menu_code || "—"}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => setPreviewOpen(true)}
          >
            <FileText className="w-4 h-4 mr-2" />
            Preview
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => save("save_draft")}
          >
            Save Draft
          </Button>
          <Button
            type="button"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => save("submit")}
          >
            Submit
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>

      <div className="border-b p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="text-[12px] font-medium">Title *</div>
          <input
            className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <div className="text-[12px] font-medium">Subtitle</div>
          <input
            className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 border-t-0">
        <div className="h-full border rounded-none overflow-hidden relative">
          {!loading ? (
            <LexicalPlaygroundEditor
              key={`editor:${mode}:${helpDocUuid || "new"}:${editorMountKey}`}
              initialValue={editorJson}
              onChange={(json) => setEditorJson(json)}
              uploadImage={uploadDmsImage}
            />
          ) : null}
        </div>
      </div>

      <SmartDrawer
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title="Document Preview"
        subtitle="Best fit-A4"
        width={800}
      >
        <div className="w-full h-full px-4 overflow-auto">
          <PaginatedA4 className="overflow-hidden">
            <LexicalPlaygroundEditor
              key={`preview:${mode}:${helpDocUuid || "new"}:${editorMountKey}`}
              initialValue={editorJson}
              onChange={() => {}}
              uploadImage={uploadDmsImage}
              readOnly
            />
          </PaginatedA4>
        </div>
      </SmartDrawer>
    </div>
  );
}