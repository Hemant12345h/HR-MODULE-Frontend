// src/compos/brand/AppLogo.tsx

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/store/theme.store";

type AppLogoProps = {
  className?: string;
  imgClassName?: string;
  textClassName?: string;
  size?: number;
  label?: string;
  src?: string;
  alt?: string;
  showText?: boolean;
  stacked?: boolean;
};

export default function AppLogo({
  className,
  imgClassName,
  size = 42,
  src,
  alt = "SaiDam",
  stacked = true,
}: AppLogoProps) {
  const { theme } = useThemeStore();

  const resolvedSrc =
    src ?? (theme === "light" ? "/assets/other/logolight.png" : "/assets/other/logodark.png");

  return (
    <div
      className={cn(
        "flex items-center",
        stacked ? "flex-col py-1" : "flex-row gap-2",
        className
      )}
    >
      <img
        src={resolvedSrc}
        width={size}
        height={size}
        alt={alt}
        draggable={false}
        className={cn("object-contain", imgClassName)}
      />
    </div>
  );
}