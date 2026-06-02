"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import SearchInput from "@/compos/other/SearchInput";

export interface DmsBreadcrumbProps {
  path: { id: string; name: string }[];
  onNavigate: (index: number) => void;
  search: string;
  setSearch: (v: string) => void;
  icon?: LucideIcon;
}

export default function DmsBreadcrumb({
  path,
  onNavigate,
  search,
  setSearch,
  icon: Icon,
}: DmsBreadcrumbProps) {
  return (
    <div className="w-full flex items-center justify-between gap-4">

      <div className="flex items-center gap-2 min-w-0">
        {Icon && <Icon className="w-4 h-4 text-primary shrink-0" />}

        <Breadcrumb>
          <BreadcrumbList>
            {path.map((node, idx) => (
              <React.Fragment key={node.id}>
                <BreadcrumbItem>
                  <span
                    className="cursor-pointer font-semibold text-[12px] hover:underline truncate"
                    onClick={() => onNavigate(idx)}
                  >
                    {node.name}
                  </span>
                </BreadcrumbItem>
                {idx < path.length - 1 && <BreadcrumbSeparator />}
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search documents…"
      />
    </div>
  );
}
