"use client";

import { Folder, SquareArrowOutUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  description?: string;
  count: number;
  active?: boolean;
  onClick: () => void;
}

export default function DmsFolderCard({
  name,
  description,
  count,
  active,
  onClick,
}: Props) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "border bg-[hsl(var(--card))] flex items-center cursor-pointer select-none px-3 h-[60px] w-full square shadow-sm",
        active
          ? "border-[hsl(var(--primary))]"
          : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]"
      )}
    >
      {/* LEFT ICON */}
      <Folder className="w-7 h-7 text-primary mr-3" />

      {/* MIDDLE TEXT */}
      <div className="flex-1 min-w-0 flex flex-col leading-tight">
        <span className="text-sm font-semibold truncate">{name}</span>
        <span className="text-xs text-muted-foreground truncate">
          {description ? `${description} • ${count} items` : `${count} items`}
        </span>
      </div>

      {/* RIGHT ICON */}
      <SquareArrowOutUpRight className="w-5 h-5 text-muted-foreground ml-3" />
    </div>
  );
}
