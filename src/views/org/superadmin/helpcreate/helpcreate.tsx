"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { Button } from "@/components/ui/button";

import TopHeader from "./parts/TopHeader";
import TopicsPanel from "./parts/TopicsPanel";
import HelpDocsTable from "./parts/HelpDocsTable";
import HelpVideosTable from "./parts/HelpVideosTable";
import HelpDocEditor from "./parts/HelpDocEditor";
import HelpVideoEditor from "./parts/HelpVideoEditor";
import ActivityLogDrawer from "./parts/ActivityLogDrawer";

import { getCounts, listDocuments, listTopics, listVideos } from "./api";

import type {
  EditorMode,
  HelpCounts,
  HelpDocRow,
  HelpTopicRow,
  HelpVideoRow,
  HelpWorkflowStatus,
} from "./types";

type ContentTab = "documents" | "videos";

export default function HelpContentPage() {
  const [mode, setMode] = useState<HelpWorkflowStatus>("browse");
  const [tab, setTab] = useState<ContentTab>("documents");
  const [search, setSearch] = useState("");
  const [topicSearch, setTopicSearch] = useState("");
  const [activeModuleKey, setActiveModuleKey] = useState("");
  const [expandedMainKeys, setExpandedMainKeys] = useState<string[]>([]);

  const [topicsLoading, setTopicsLoading] = useState(false);
  const [topics, setTopics] = useState<HelpTopicRow[]>([]);
  const [activeMenuCode, setActiveMenuCode] = useState("");

  const [countsLoading, setCountsLoading] = useState(false);
  const [counts, setCounts] = useState<HelpCounts>({
    draft: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
    reverted: 0,
  });

  const [rowsLoading, setRowsLoading] = useState(false);
  const [docRows, setDocRows] = useState<HelpDocRow[]>([]);
  const [videoRows, setVideoRows] = useState<HelpVideoRow[]>([]);

  const [docEditorOpen, setDocEditorOpen] = useState(false);
  const [docEditorMode, setDocEditorMode] = useState<EditorMode>("create");
  const [activeHelpDocUuid, setActiveHelpDocUuid] = useState<string | null>(null);

  const [videoEditorOpen, setVideoEditorOpen] = useState(false);
  const [videoEditorMode, setVideoEditorMode] = useState<EditorMode>("create");
  const [activeHelpVideoUuid, setActiveHelpVideoUuid] = useState<string | null>(null);

  const [actOpen, setActOpen] = useState(false);
  const [actMode, setActMode] = useState<"entity" | "range">("entity");
  const [actEntity, setActEntity] = useState<"document" | "video">("document");
  const [actEntityUuid, setActEntityUuid] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState("Activity Log");

  const moduleOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of topics || []) {
      const key = String((r as any).module_key || "").trim();
      const label = String((r as any).module_label || key || "Other").trim();
      if (!key) continue;
      if (!map.has(key)) map.set(key, label);
    }
    return Array.from(map.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [topics]);

  const visibleTopics = useMemo(() => {
    const mk = String(activeModuleKey || "").trim();
    if (!mk) return [];
    return (topics || []).filter(
      (x) => String((x as any).module_key || "").trim() === mk
    );
  }, [topics, activeModuleKey]);

  const activeTopic = useMemo(
    () => visibleTopics.find((x) => x.menu_code === activeMenuCode) || null,
    [visibleTopics, activeMenuCode]
  );

  const isTopicScopedMode = mode === "approved";

  const loadTopics = useCallback(async () => {
    setTopicsLoading(true);
    try {
      const list = await listTopics(topicSearch);
      const next = list || [];
      setTopics(next);

      const nextModuleOptions = Array.from(
        new Map(
          next
            .map((x) => {
              const key = String((x as any).module_key || "").trim();
              const label = String((x as any).module_label || key || "Other").trim();
              return key ? [key, label] : null;
            })
            .filter(Boolean) as [string, string][]
        ).entries()
      )
        .map(([value, label]) => ({ value, label }))
        .sort((a, b) => a.label.localeCompare(b.label));

      setActiveModuleKey((prev) => {
        if (prev && nextModuleOptions.some((x) => x.value === prev)) return prev;
        return nextModuleOptions[0]?.value || "";
      });

      setExpandedMainKeys([]);
    } catch (e: any) {
      toast.error(e?.message || "Topics load failed");
      setTopics([]);
      setActiveModuleKey("");
      setActiveMenuCode("");
      setExpandedMainKeys([]);
    } finally {
      setTopicsLoading(false);
    }
  }, [topicSearch]);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    if (!moduleOptions.length) {
      setActiveModuleKey("");
      setActiveMenuCode("");
      setExpandedMainKeys([]);
      return;
    }

    setActiveModuleKey((prev) => {
      if (prev && moduleOptions.some((x) => x.value === prev)) return prev;
      return moduleOptions[0]?.value || "";
    });
  }, [moduleOptions]);

  useEffect(() => {
    const list = visibleTopics || [];

    setActiveMenuCode((prev) => {
      if (prev && list.some((x) => x.menu_code === prev)) return prev;
      return String(list?.[0]?.menu_code || "");
    });

    const keys = Array.from(
      new Set(
        list.map((r) => {
          const main = String((r as any).main_menu || "General").trim() || "General";
          return `main:${main}`;
        })
      )
    );
    setExpandedMainKeys(keys);
  }, [visibleTopics, activeModuleKey]);

  const loadCounts = useCallback(async () => {
    setCountsLoading(true);
    try {
      const dto = await getCounts(tab === "documents" ? "document" : "video", {
        menu_code: isTopicScopedMode ? activeMenuCode : undefined,
        q: search,
      });
      setCounts(dto);
    } catch (e: any) {
      toast.error(e?.message || "Counts load failed");
      setCounts({ draft: 0, submitted: 0, approved: 0, rejected: 0, reverted: 0 });
    } finally {
      setCountsLoading(false);
    }
  }, [tab, search, isTopicScopedMode, activeMenuCode]);

  const loadRows = useCallback(async () => {
    if (mode === "browse") {
      setDocRows([]);
      setVideoRows([]);
      return;
    }

    setRowsLoading(true);
    try {
      if (tab === "documents") {
        const list = await listDocuments({
          menu_code: isTopicScopedMode ? activeMenuCode : undefined,
          status: mode,
          q: search,
        });
        setDocRows(list || []);
      } else {
        const list = await listVideos({
          menu_code: isTopicScopedMode ? activeMenuCode : undefined,
          status: mode,
          q: search,
        });
        setVideoRows(list || []);
      }
    } catch (e: any) {
      toast.error(e?.message || "Records load failed");
      setDocRows([]);
      setVideoRows([]);
    } finally {
      setRowsLoading(false);
    }
  }, [mode, tab, search, isTopicScopedMode, activeMenuCode]);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const title = useMemo(() => {
    if (docEditorOpen) return "Help Document Editor";
    if (videoEditorOpen) return "Help Video Editor";
    if (mode === "browse") return "Help Content";
    if (!isTopicScopedMode) {
      return `${tab === "documents" ? "Documents" : "Videos"} • ${mode.toUpperCase()}`;
    }
    if (activeTopic) {
      return `${activeTopic.topic_label} • ${tab === "documents" ? "Documents" : "Videos"}`;
    }
    return "Help Content";
  }, [activeTopic, tab, mode, isTopicScopedMode, docEditorOpen, videoEditorOpen]);

  const subtitle = useMemo(() => {
    if (mode === "browse") return "Select topic";
    if (!isTopicScopedMode) {
      return `All ${tab} • ${mode}`;
    }
    if (!activeTopic) return "Select topic";
    const parts = [
      (activeTopic as any).module_label || (activeTopic as any).module_key || "",
      activeTopic.main_menu || "",
      activeTopic.menu_group || "",
      activeTopic.route || "",
    ].filter(Boolean);
    return parts.join(" • ");
  }, [activeTopic, mode, tab, isTopicScopedMode]);

  const openDoc = (row: HelpDocRow, modeX: "edit" | "view") => {
    setActiveHelpDocUuid(row.help_doc_uuid);
    setDocEditorMode(modeX);
    setDocEditorOpen(true);
  };

  const renewDoc = (row: HelpDocRow) => {
    setActiveHelpDocUuid(row.help_doc_uuid);
    setDocEditorMode("renew");
    setDocEditorOpen(true);
  };

  const openVideo = (row: HelpVideoRow, modeX: "edit" | "view") => {
    setActiveHelpVideoUuid(row.help_video_uuid);
    setVideoEditorMode(modeX);
    setVideoEditorOpen(true);
  };

  const renewVid = (row: HelpVideoRow) => {
    setActiveHelpVideoUuid(row.help_video_uuid);
    setVideoEditorMode("renew");
    setVideoEditorOpen(true);
  };

  const openActivityEntity = (
    entity: "document" | "video",
    entityUuid: string,
    titleX: string
  ) => {
    setActMode("entity");
    setActEntity(entity);
    setActEntityUuid(entityUuid);
    setActTitle(titleX || "Activity Log");
    setActOpen(true);
  };

  const openActivityRange = () => {
    if (isTopicScopedMode && !activeMenuCode) return toast.error("Select topic first");
    setActMode("range");
    setActEntity(tab === "documents" ? "document" : "video");
    setActEntityUuid(null);
    setActTitle(
      isTopicScopedMode ? `Activity Log • ${activeMenuCode}` : `Activity Log • All ${tab}`
    );
    setActOpen(true);
  };

  const toggleMain = (key: string) => {
    setExpandedMainKeys((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  if (docEditorOpen) {
    return (
      <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
        <HelpDocEditor
          open={docEditorOpen}
          mode={docEditorMode}
          topic={activeTopic}
          helpDocUuid={activeHelpDocUuid}
          onClose={() => {
            setDocEditorOpen(false);
            setActiveHelpDocUuid(null);
          }}
          onSaved={async () => {
            setDocEditorOpen(false);
            setActiveHelpDocUuid(null);
            setMode("draft");
            await loadCounts();
            await loadRows();
          }}
        />
      </div>
    );
  }

  if (videoEditorOpen) {
    return (
      <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
        <HelpVideoEditor
          open={videoEditorOpen}
          mode={videoEditorMode}
          topic={activeTopic}
          helpVideoUuid={activeHelpVideoUuid}
          onClose={() => {
            setVideoEditorOpen(false);
            setActiveHelpVideoUuid(null);
          }}
          onSaved={async () => {
            setVideoEditorOpen(false);
            setActiveHelpVideoUuid(null);
            setMode("draft");
            await loadCounts();
            await loadRows();
          }}
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col border bg-[hsl(var(--background))] overflow-hidden">
      {topicsLoading || rowsLoading ? <LoaderCentered overlay opacity={0.6} /> : null}

      <TopHeader
        title={title}
        subtitle={subtitle}
        mode={mode}
        onMode={(v) => {
          setMode(v);
          setSearch("");
        }}
        search={search}
        onSearch={setSearch}
        onActivityRange={openActivityRange}
        counts={counts}
        countsLoading={countsLoading}
        hasTopic={isTopicScopedMode ? !!activeTopic : true}
      />

      <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={tab === "documents" ? "default" : "outline"}
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => setTab("documents")}
          >
            Documents
          </Button>
          <Button
            type="button"
            variant={tab === "videos" ? "default" : "outline"}
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => setTab("videos")}
          >
            Videos
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {tab === "documents" ? (
            <Button
              type="button"
              className="h-[30px] px-3 text-[12px] rounded-none"
              disabled={!activeTopic}
              onClick={() => {
                setDocEditorMode("create");
                setActiveHelpDocUuid(null);
                setDocEditorOpen(true);
              }}
            >
              + Create Document
            </Button>
          ) : (
            <Button
              type="button"
              className="h-[30px] px-3 text-[12px] rounded-none"
              disabled={!activeTopic}
              onClick={() => {
                setVideoEditorMode("create");
                setActiveHelpVideoUuid(null);
                setVideoEditorOpen(true);
              }}
            >
              + Create Video
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <div className="w-[360px] border-r min-w-0">
          <TopicsPanel
            loading={topicsLoading}
            rows={topics}
            activeMenuCode={activeMenuCode}
            onSelect={setActiveMenuCode}
            search={topicSearch}
            onSearch={setTopicSearch}
            activeModuleKey={activeModuleKey}
            onModuleChange={setActiveModuleKey}
            expandedMainKeys={expandedMainKeys}
            onToggleMain={toggleMain}
            onExpandAll={(keys) => setExpandedMainKeys(keys)}
            onCollapseAll={() => setExpandedMainKeys([])}
          />
        </div>

        <div className="flex-1 min-w-0 min-h-0">
          {mode === "browse" ? (
            <div className="h-full flex items-center justify-center text-[12px] text-muted-foreground">
              Select a topic and open a workflow tab.
            </div>
          ) : mode === "approved" && !activeTopic ? (
            <div className="h-full flex items-center justify-center text-[12px] text-muted-foreground">
              Select topic first.
            </div>
          ) : tab === "documents" ? (
            <HelpDocsTable
              rows={docRows}
              mode={mode}
              onOpen={openDoc}
              onRenew={renewDoc}
              onActivity={(row) =>
                openActivityEntity("document", row.help_doc_uuid, row.title)
              }
            />
          ) : (
            <HelpVideosTable
              rows={videoRows}
              mode={mode}
              onOpen={openVideo}
              onRenew={renewVid}
              onActivity={(row) =>
                openActivityEntity("video", row.help_video_uuid, row.title)
              }
            />
          )}
        </div>
      </div>

      <ActivityLogDrawer
        open={actOpen}
        onOpenChange={setActOpen}
        mode={actMode}
        entity={actEntity}
        entityUuid={actEntityUuid}
        menuCode={isTopicScopedMode ? activeMenuCode : undefined}
        title={actTitle}
      />
    </div>
  );
}