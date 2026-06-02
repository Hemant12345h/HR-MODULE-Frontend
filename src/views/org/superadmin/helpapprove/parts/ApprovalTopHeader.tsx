"use client";

import React from "react";
import SearchInput from "@/compos/other/SearchInput";
import { Button } from "@/components/ui/button";
import type { ApprovalTab } from "../types";

export default function ApprovalTopHeader({
  tab,
  onTabChange,
  search,
  onSearch,
}: {
  tab: ApprovalTab;
  onTabChange: (v: ApprovalTab) => void;
  search: string;
  onSearch: (v: string) => void;
}) {
  return (
    <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[13px] font-semibold truncate">Help Approval</div>
        <div className="text-[11px] text-muted-foreground truncate">
          Submitted records pending review
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <SearchInput
          value={search}
          onChange={onSearch}
          placeholder="Search submitted..."
          className="w-52"
        />

        <Button
          type="button"
          variant={tab === "documents" ? "default" : "outline"}
          className="h-[30px] px-3 text-[12px] rounded-none"
          onClick={() => onTabChange("documents")}
        >
          Documents
        </Button>

        <Button
          type="button"
          variant={tab === "videos" ? "default" : "outline"}
          className="h-[30px] px-3 text-[12px] rounded-none"
          onClick={() => onTabChange("videos")}
        >
          Videos
        </Button>
      </div>
    </div>
  );
}