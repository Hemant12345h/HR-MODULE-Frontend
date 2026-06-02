"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import LoaderCentered from "@/compos/other/LoaderCentered";
import SmartDrawer from "@/compos/other/SmartDrawer";
import PaginatedA4 from "@/compos/other/LexicalPaginatedA4";
import LexicalPlaygroundEditor from "@/components/lexical-playground/LexicalEditorPlayground";
import { uploadDmsImage } from "@/views/dms/files/dmsFiles.api";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { FileText } from "lucide-react";
import {
  approveDocument,
  getDocument,
  rejectDocument,
  revertDocument,
  updateDocument,
} from "../api";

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

export default function ApprovalDocEditor({
  open,
  helpDocUuid,
  onClose,
  onDone,
}: {
  open: boolean;
  helpDocUuid: string | null;
  onClose: () => void;
  onDone: () => Promise<void> | void;
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [menuCode, setMenuCode] = useState("");
  const [editorJson, setEditorJson] = useState<any>(EMPTY_EDITOR_JSON);
  const [editorMountKey, setEditorMountKey] = useState(0);
  const [baseSnapshot, setBaseSnapshot] = useState("");

  useEffect(() => {
    if (!open) return;

    (async () => {
      setPreviewOpen(false);
      setLoading(true);
      try {
        const u = String(helpDocUuid || "").trim();
        if (!u) throw new Error("help_doc_uuid missing");

        const dto = await getDocument(u);
        const parsed = safeJsonParse(dto.payload_text, EMPTY_EDITOR_JSON);

        setTitle(String(dto.title || ""));
        setSubtitle(String(dto.subtitle || ""));
        setMenuCode(String(dto.menu_code || ""));
        setEditorJson(parsed);
        setEditorMountKey((k) => k + 1);

        setBaseSnapshot(
          JSON.stringify({
            title: String(dto.title || ""),
            subtitle: String(dto.subtitle || ""),
            payload_text: JSON.stringify(parsed),
          }),
        );
      } catch (e: any) {
        toast.error(e?.message || "Load failed");
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [open, helpDocUuid, onClose]);

  const payloadText = useMemo(
    () => JSON.stringify(editorJson || EMPTY_EDITOR_JSON),
    [editorJson],
  );

  const currentSnapshot = useMemo(
    () =>
      JSON.stringify({
        title: String(title || ""),
        subtitle: String(subtitle || ""),
        payload_text: payloadText,
      }),
    [title, subtitle, payloadText],
  );

  const dirty = currentSnapshot !== baseSnapshot;

  const persistSubmitted = async () => {
    const u = String(helpDocUuid || "").trim();
    if (!u) throw new Error("help_doc_uuid missing");

    await updateDocument(u, {
      menu_code: menuCode,
      title: String(title || "").trim(),
      subtitle: String(subtitle || "").trim(),
      payload_text: payloadText,
      action: "submit",
    });

    setBaseSnapshot(currentSnapshot);
  };

  const doSave = async () => {
    setSaving(true);
    try {
      await persistSubmitted();
      toast.success("Changes saved");
      await onDone();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const doApprove = async () => {
    setSaving(true);
    try {
      if (dirty) await persistSubmitted();
      await approveDocument(String(helpDocUuid || ""));
      toast.success("Approved");
      await onDone();
    } catch (e: any) {
      toast.error(e?.message || "Approve failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmAction = (action: "reject" | "revert") => {
    const label = action === "reject" ? "Reject Document" : "Revert Document";
    const msg =
      action === "reject"
        ? "Are you sure you want to reject this document?"
        : "Are you sure you want to revert this document?";

    showConfirmToast({
      title: label,
      message: msg,
      yesLabel: action === "reject" ? "Reject" : "Revert",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        required: true,
        label: "Remarks",
        placeholder: "Enter remarks...",
        minLength: 1,
        maxLength: 500,
        rows: 4,
      },
      onYes: async (data) => {
        const text = String(data?.remarks || "").trim();

        if (!text) {
          toast.error("Remarks required");
          return;
        }

        setSaving(true);
        try {
          if (dirty) await persistSubmitted();

          const u = String(helpDocUuid || "").trim();
          if (!u) throw new Error("help_doc_uuid missing");

          if (action === "reject") {
            await rejectDocument(u, text);
            toast.success("Rejected");
          } else {
            await revertDocument(u, text);
            toast.success("Reverted");
          }

          await onDone();
        } catch (e: any) {
          toast.error(e?.message || "Action failed");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[hsl(var(--background))] overflow-hidden">
      {loading || saving ? <LoaderCentered overlay opacity={0.6} /> : null}

      <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold truncate">
            Document Review
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            Submitted • Topic: {menuCode || "—"}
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
            onClick={doSave}
          >
            Save Changes
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => confirmAction("revert")}
          >
            Revert
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => confirmAction("reject")}
          >
            Reject
          </Button>

          <Button
            type="button"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={doApprove}
          >
            Approve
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
              key={`editor:${helpDocUuid || "new"}:${editorMountKey}`}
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
              key={`preview:${helpDocUuid || "new"}:${editorMountKey}`}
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
