// src\views\profile\help\help.tsx

"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  MessageCircleMore,
  Menu,
  ListChecks,
  CircleHelp,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import { Button } from "@/components/ui/button";
import ButtonGroup from "@/compos/other/ButtonGroup";

import HelpTreeNav from "./forms/HelpTreeNav";
import HelpTopicContent from "./forms/HelpTopicContent";
import FeedbackFormbar from "./forms/FeedbackFormbar";
import MyQueriesDrawer from "./forms/MyQueriesDrawer";
import type { HelpFeedbackMode, HelpTreeNode } from "./types";

type SelectedTopic = HelpTreeNode | null;
type ViewMode = "help" | "queries";

export default function HelpCenterPage() {
  const { theme } = useAppTheme();

  const [search, setSearch] = useState("");
  const [expandedMainKeys, setExpandedMainKeys] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<SelectedTopic>(null);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState<HelpFeedbackMode>("general");
  const [feedbackTopic, setFeedbackTopic] = useState<SelectedTopic>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("help");
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);

  const toggleMain = (key: string) => {
    setExpandedMainKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSelectNode = (node: HelpTreeNode) => {
    setSelectedTopic(node);
    setMobileTreeOpen(false);
    setViewMode("help");
  };

  const openGeneralFeedback = () => {
    setFeedbackMode("general");
    setFeedbackTopic(null);
    setFeedbackOpen(true);
  };

  const openTopicFeedback = () => {
    if (!selectedTopic) {
      openGeneralFeedback();
      return;
    }

    setFeedbackMode("topic");
    setFeedbackTopic(selectedTopic);
    setFeedbackOpen(true);
  };

  const topButtons = [
    {
      key: "help",
      label: "Help",
      icon: CircleHelp,
      variant: "outline" as const,
    },
    {
      key: "queries",
      label: "My Queries",
      icon: ListChecks,
      variant: "outline" as const,
    },
  ];

  return (
    <div
      className="w-full h-full border bg-[hsl(var(--background))] flex flex-col overflow-hidden"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex items-center gap-2",
            "md:items-center md:justify-between md:h-[40px]"
          )}
        >
          <div className="flex items-center gap-2 flex-1 md:flex-none">
            {viewMode === "help" && (
              <button
                type="button"
                className="md:hidden rounded-none btn-pressable"
                onClick={() => setMobileTreeOpen(true)}
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            <div className="flex flex-col gap-0.5">
              <h1 className="text-base md:text-sm font-semibold">
                Help &amp; Support
              </h1>
              <p className="text-[11px] md:text-xs text-muted-foreground">
                {viewMode === "queries"
                  ? "Track your raised queries and latest updates."
                  : "Search module-wise help, documents, videos and support."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {viewMode === "help" && (
              <div className="hidden md:flex border px-2 py-1 items-center gap-2 w-[260px]">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search modules, screens, help..."
                  className="bg-transparent outline-none text-xs w-full"
                />
              </div>
            )}

            <ButtonGroup
              buttons={topButtons}
              activeKey={viewMode}
              onAction={(key) => setViewMode(key as ViewMode)}
              preset="outline"
              className="hidden md:flex"
            />

            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-none btn-pressable md:hidden"
              onClick={() =>
                setViewMode((prev) => (prev === "help" ? "queries" : "help"))
              }
            >
              {viewMode === "help" ? (
                <>
                  <ListChecks className="w-4 h-4" />
                  <span className="text-xs">My Queries</span>
                </>
              ) : (
                <>
                  <CircleHelp className="w-4 h-4" />
                  <span className="text-xs">Help</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              size="sm"
              className="rounded-none btn-pressable"
              onClick={openGeneralFeedback}
            >
              <MessageCircleMore className="w-4 h-4" />
              <span className="text-xs">Feedback</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {viewMode === "help" && (
          <div className="hidden md:flex w-[260px] min-w-[220px] max-w-[280px] border-r">
            <HelpTreeNav
              search={search}
              onSearchChange={setSearch}
              expandedMainKeys={expandedMainKeys}
              onToggleMain={toggleMain}
              selectedTopic={selectedTopic}
              onSelectNode={handleSelectNode}
              variant="desktop"
            />
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col relative">
          {viewMode === "help" ? (
            <HelpTopicContent
              selected={selectedTopic}
              onNotHelpful={openTopicFeedback}
            />
          ) : (
            <MyQueriesDrawer
              open={viewMode === "queries"}
              onClose={() => setViewMode("help")}
            />
          )}
        </div>

        <FeedbackFormbar
          open={feedbackOpen}
          mode={feedbackMode}
          topic={feedbackTopic}
          onClose={() => setFeedbackOpen(false)}
        />

        <AnimatePresence>
          {mobileTreeOpen && viewMode === "help" && (
            <>
              <motion.div
                className="fixed inset-0 bg-black/40 z-40 md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileTreeOpen(false)}
              />

              <motion.div
                className="fixed inset-y-0 left-0 w-[80%] max-w-[320px] bg-[hsl(var(--background))] border-r z-50 md:hidden flex"
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <HelpTreeNav
                  search={search}
                  onSearchChange={setSearch}
                  expandedMainKeys={expandedMainKeys}
                  onToggleMain={toggleMain}
                  selectedTopic={selectedTopic}
                  onSelectNode={handleSelectNode}
                  variant="mobile"
                  onCloseMobile={() => setMobileTreeOpen(false)}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}