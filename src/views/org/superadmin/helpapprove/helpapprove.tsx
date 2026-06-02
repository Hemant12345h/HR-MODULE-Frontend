"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import ApprovalTopHeader from "./parts/ApprovalTopHeader";
import SubmittedDocsTable from "./parts/SubmittedDocsTable";
import SubmittedVideosTable from "./parts/SubmittedVideosTable";
import ApprovalDocEditor from "./parts/ApprovalDocEditor";
import ApprovalVideoEditor from "./parts/ApprovalVideoEditor";
import ActivityLogDrawer from "../helpcreate/parts/ActivityLogDrawer";

import {
  approveDocument,
  approveVideo,
  listSubmittedDocuments,
  listSubmittedVideos,
  rejectDocument,
  rejectVideo,
  revertDocument,
  revertVideo,
} from "./api";

import type {
  ApprovalAction,
  ApprovalTab,
  SubmittedDocRow,
  SubmittedVideoRow,
} from "./types";

export default function HelpApprovePage() {
  const [tab, setTab] = useState<ApprovalTab>("documents");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [docRows, setDocRows] = useState<SubmittedDocRow[]>([]);
  const [videoRows, setVideoRows] = useState<SubmittedVideoRow[]>([]);

  const [docEditorOpen, setDocEditorOpen] = useState(false);
  const [activeHelpDocUuid, setActiveHelpDocUuid] = useState<string | null>(
    null,
  );

  const [videoEditorOpen, setVideoEditorOpen] = useState(false);
  const [activeHelpVideoUuid, setActiveHelpVideoUuid] = useState<string | null>(
    null,
  );

  const [actOpen, setActOpen] = useState(false);
  const [actEntity, setActEntity] = useState<"document" | "video">("document");
  const [actEntityUuid, setActEntityUuid] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState("Activity Log");

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "documents") {
        const list = await listSubmittedDocuments({ q: search });
        setDocRows(list || []);
      } else {
        const list = await listSubmittedVideos({ q: search });
        setVideoRows(list || []);
      }
    } catch (e: any) {
      toast.error(e?.message || "Records load failed");
      setDocRows([]);
      setVideoRows([]);
    } finally {
      setLoading(false);
    }
  }, [tab, search]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const quickApproveDoc = async (row: SubmittedDocRow) => {
    try {
      await approveDocument(row.help_doc_uuid);
      toast.success("Approved");
      await loadRows();
    } catch (e: any) {
      toast.error(e?.message || "Approve failed");
    }
  };

  const quickApproveVideo = async (row: SubmittedVideoRow) => {
    try {
      await approveVideo(row.help_video_uuid);
      toast.success("Approved");
      await loadRows();
    } catch (e: any) {
      toast.error(e?.message || "Approve failed");
    }
  };

  const openConfirm = (
    entity: "document" | "video",
    action: ApprovalAction,
    uuid: string,
  ) => {
    if (action === "approve") return;

    const label = entity === "document" ? "document" : "video";
    const title = action === "reject" ? `Reject ${label}` : `Revert ${label}`;
    const message =
      action === "reject"
        ? `Are you sure you want to reject this ${label}?`
        : `Are you sure you want to revert this ${label}?`;

    showConfirmToast({
      title,
      message,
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

        try {
          if (entity === "document") {
            if (action === "reject") await rejectDocument(uuid, text);
            if (action === "revert") await revertDocument(uuid, text);
          } else {
            if (action === "reject") await rejectVideo(uuid, text);
            if (action === "revert") await revertVideo(uuid, text);
          }

          toast.success(action === "reject" ? "Rejected" : "Reverted");
          await loadRows();
        } catch (e: any) {
          toast.error(e?.message || "Action failed");
        }
      },
    });
  };

  const openActivity = (
    entity: "document" | "video",
    entityUuid: string,
    title: string,
  ) => {
    setActEntity(entity);
    setActEntityUuid(entityUuid);
    setActTitle(title || "Activity Log");
    setActOpen(true);
  };

  if (docEditorOpen) {
    return (
      <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
        <ApprovalDocEditor
          open={docEditorOpen}
          helpDocUuid={activeHelpDocUuid}
          onClose={() => {
            setDocEditorOpen(false);
            setActiveHelpDocUuid(null);
          }}
          onDone={async () => {
            setDocEditorOpen(false);
            setActiveHelpDocUuid(null);
            await loadRows();
          }}
        />
      </div>
    );
  }

  if (videoEditorOpen) {
    return (
      <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
        <ApprovalVideoEditor
          open={videoEditorOpen}
          helpVideoUuid={activeHelpVideoUuid}
          onClose={() => {
            setVideoEditorOpen(false);
            setActiveHelpVideoUuid(null);
          }}
          onDone={async () => {
            setVideoEditorOpen(false);
            setActiveHelpVideoUuid(null);
            await loadRows();
          }}
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col border bg-[hsl(var(--background))] overflow-hidden">
      {loading ? <LoaderCentered overlay opacity={0.6} /> : null}

      <ApprovalTopHeader
        tab={tab}
        onTabChange={setTab}
        search={search}
        onSearch={setSearch}
      />

      <div className="flex-1 min-h-0">
        {tab === "documents" ? (
          <SubmittedDocsTable
            rows={docRows}
            onReview={(row) => {
              setActiveHelpDocUuid(row.help_doc_uuid);
              setDocEditorOpen(true);
            }}
            onApprove={quickApproveDoc}
            onReject={(row) =>
              openConfirm("document", "reject", row.help_doc_uuid)
            }
            onRevert={(row) =>
              openConfirm("document", "revert", row.help_doc_uuid)
            }
            onActivity={(row) =>
              openActivity("document", row.help_doc_uuid, row.title)
            }
          />
        ) : (
          <SubmittedVideosTable
            rows={videoRows}
            onReview={(row) => {
              setActiveHelpVideoUuid(row.help_video_uuid);
              setVideoEditorOpen(true);
            }}
            onApprove={quickApproveVideo}
            onReject={(row) =>
              openConfirm("video", "reject", row.help_video_uuid)
            }
            onRevert={(row) =>
              openConfirm("video", "revert", row.help_video_uuid)
            }
            onActivity={(row) =>
              openActivity("video", row.help_video_uuid, row.title)
            }
          />
        )}
      </div>

      <ActivityLogDrawer
        open={actOpen}
        onOpenChange={setActOpen}
        mode="entity"
        entity={actEntity}
        entityUuid={actEntityUuid}
        title={actTitle}
      />
    </div>
  );
}
