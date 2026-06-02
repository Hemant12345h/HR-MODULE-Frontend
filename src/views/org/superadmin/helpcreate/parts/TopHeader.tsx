"use client";

import React from "react";
import SearchInput from "@/compos/other/SearchInput";
import { Button } from "@/components/ui/button";
import IconButton from "@/compos/other/IconButton";
import { NotebookText } from "lucide-react";
import type { HelpCounts, HelpWorkflowStatus } from "../types";

export default function TopHeader({
  title,
  subtitle,
  mode,
  onMode,
  search,
  onSearch,
  onActivityRange,
  counts,
  countsLoading,
  hasTopic,
}: {
  title: string;
  subtitle: string;
  mode: HelpWorkflowStatus;
  onMode: (v: HelpWorkflowStatus) => void;
  search: string;
  onSearch: (v: string) => void;
  onActivityRange: () => void;
  counts: HelpCounts;
  countsLoading?: boolean;
  hasTopic: boolean;
}) {
  const n = (k: keyof HelpCounts) => (countsLoading ? "…" : String(counts?.[k] ?? 0));

  const needsTopic = (k: HelpWorkflowStatus) => k === "approved";

  const Btn = ({ k, label }: { k: HelpWorkflowStatus; label: string }) => (
    <Button
      type="button"
      variant={mode === k ? "default" : "outline"}
      className="h-[30px] px-3 text-[12px] rounded-none"
      onClick={() => onMode(k)}
      disabled={needsTopic(k) && !hasTopic}
    >
      {label}
    </Button>
  );

  return (
    <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[13px] font-semibold truncate">{title}</div>
        <div className="text-[11px] text-muted-foreground truncate">{subtitle}</div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <SearchInput value={search} onChange={onSearch} placeholder="Search..." className="w-40" />

        <Btn k="browse" label="Topics" />
        <Btn k="draft" label={`Draft (${n("draft")})`} />
        <Btn k="submitted" label={`Submitted (${n("submitted")})`} />
        <Btn k="approved" label={`Approved (${n("approved")})`} />
        <Btn k="rejected" label={`Rejected (${n("rejected")})`} />
        <Btn k="reverted" label={`Reverted (${n("reverted")})`} />

        <IconButton
          title="Activity Log (Date Range)"
          onClick={onActivityRange}
          tone="primary"
          className="h-[30px] w-[30px] flex items-center justify-center"
        >
          <NotebookText className="w-4 h-4" />
        </IconButton>
      </div>
    </div>
  );
}