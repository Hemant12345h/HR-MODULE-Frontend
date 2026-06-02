// src/compos/brand/CompanyLogo.tsx

"use client";

import React from "react";
import { cn } from "@/lib/utils";

type CompanyLogoProps = {
  className?: string;
  imgClassName?: string;
  size?: number;
  alt?: string;
  fallbackSrc?: string;
};

function getCompanyLogoUrl() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const cnylogo = String(user?.cnylogo || "").trim();

    if (!cnylogo) return "";

    const base = String(import.meta.env.VITE_FILES_BASE_URL || "").replace(
      /\/$/,
      "",
    );

    return `${base}/${cnylogo.replace(/^\//, "")}`;
  } catch {
    return "";
  }
}

export default function CompanyLogo({
  className,
  imgClassName,
  size = 42,
  alt = "Company Logo",
  fallbackSrc = "/assets/icons/SaiDami.png",
}: CompanyLogoProps) {
  const src = getCompanyLogoUrl() || fallbackSrc;

  return (
    <div className={cn("flex items-center justify-center", className)}>
      <img
        src={src}
        width={size}
        height={size}
        alt={alt}
        draggable={false}
        className={cn("rounded object-contain", imgClassName)}
        onError={(e) => {
          e.currentTarget.src = fallbackSrc;
        }}
      />
    </div>
  );
}