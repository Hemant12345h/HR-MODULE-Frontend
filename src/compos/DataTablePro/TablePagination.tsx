// hrm-frontend/src/compos/TablePagination.tsx

"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const sizes = [5, 10, 20, 30, 50, 100, 150];

  const MAX_VISIBLE_PAGES = 9;
  const EDGE_OFFSET = Math.floor(MAX_VISIBLE_PAGES / 2); // 4

  // 🔹 Calculate sliding window for page numbers
  let startPage = 1;
  let endPage = Math.min(totalPages, MAX_VISIBLE_PAGES);

  if (totalPages > MAX_VISIBLE_PAGES) {
    if (page <= MAX_VISIBLE_PAGES) {
      // First 9 pages: show 1–9
      startPage = 1;
      endPage = MAX_VISIBLE_PAGES;
    } else if (page >= totalPages - EDGE_OFFSET) {
      // Near the end: keep last page at the end
      endPage = totalPages;
      startPage = totalPages - MAX_VISIBLE_PAGES + 1;
    } else {
      // Middle: keep current page at center
      startPage = page - EDGE_OFFSET;
      endPage = page + EDGE_OFFSET;
    }
  }

  const pageNumbers: number[] = [];
  for (let p = startPage; p <= endPage; p += 1) {
    pageNumbers.push(p);
  }

  return (
    <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      {/* LEFT — Page Size */}
      <div className="flex flex-row justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[hsl(var(--muted-foreground))]">Rows:</span>
          <select
            className="border bg-[hsl(var(--card))] text-[hsl(var(--foreground))] rounded-md px-2 py-1"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* MIDDLE — Counter */}
        <p className="ml-5 mt-1 text-sm text-[hsl(var(--muted-foreground))] whitespace-nowrap">
          {from}–{to} of {total} entries
        </p>
      </div>

      {/* RIGHT — Buttons */}
      <div className="flex items-center justify-center gap-1">
        <Button
          variant="outline"
          size="icon"
          disabled={page === 1}
          onClick={() => onPageChange(1)}
          className="w-8 h-8"
        >
          <ChevronsLeft size={14} />
        </Button>

        <Button
          variant="outline"
          size="icon"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          className="w-8 h-8"
        >
          <ChevronLeft size={14} />
        </Button>

        {/* PAGE NUMBERS (max 9 visible) */}
        {pageNumbers.map((p) => {
          const active = p === page;
          return (
            <Button
              key={p}
              variant={active ? "default" : "outline"}
              className={`w-8 h-8 text-sm ${
                active ? "bg-[hsl(var(--accent))] text-white" : ""
              }`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </Button>
          );
        })}

        <Button
          variant="outline"
          size="icon"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          className="w-8 h-8"
        >
          <ChevronRight size={14} />
        </Button>

        <Button
          variant="outline"
          size="icon"
          disabled={page === totalPages}
          onClick={() => onPageChange(totalPages)}
          className="w-8 h-8"
        >
          <ChevronsRight size={14} />
        </Button>
      </div>
    </div>
  );
}
