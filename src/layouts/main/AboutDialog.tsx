// src/layouts/main/AboutDialog.tsx

"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  ShipWheel,
  Wrench,
  ShoppingCart,
  Users,
  BarChart3,
  ShieldCheck,
  Layers3,
  Copy,
  Check,
  AlertTriangle,
  BadgeInfo,
  Lock,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

import ParticlesPremium from "@/compos/other/Particles";
import { useAppTheme } from "@/hooks/useAppTheme";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const modules = [
  {
    title: "PMS",
    subtitle:
      "Planned maintenance, due jobs, logs, readings, spares, deferrals, and execution workflows.",
    Icon: Wrench,
  },
  {
    title: "Procurement",
    subtitle:
      "Requisitions, RFQs, vendor flow, approvals, purchasing, delivery, and supply visibility.",
    Icon: ShoppingCart,
  },
  {
    title: "Crewing",
    subtitle:
      "Crew records, deployment, certificates, travel, leave, payroll linkage, and administration.",
    Icon: Users,
  },
  {
    title: "Reporting",
    subtitle:
      "Operational dashboards, compliance summaries, analytics, reports, and management insights.",
    Icon: BarChart3,
  },
];

function SectionCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: any;
  children: React.ReactNode;
}) {
  return (
    <div className="shadow-2xl">
      <section className="bg-[hsl(var(--foreground))/0.04] backdrop-blur-sm rounded-none overflow-hidden">
        <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--primary))] px-3 py-2 flex items-center gap-2 text-primary-foreground">
          {Icon ? <Icon className="h-4 w-4" /> : null}
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>

        <div className="px-3 py-3 text-sm text-[hsl(var(--foreground))/0.88] leading-6 dark:text-black text-justify">
          {children}
        </div>
      </section>
    </div>
  );
}

export default function AboutDialog({ open, onOpenChange }: Props) {
  const { theme } = useAppTheme();
  const [copied, setCopied] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (open) {
      setAccepted(false);
      setCopied(false);
    }
  }, [open]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("welcome@saidam.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          w-[96vw] max-w-[980px]
          h-[86vh]
          p-0 rounded-none
          border border-[hsl(var(--border))]
          bg-[hsl(var(--background))]
          overflow-hidden shadow-2xl
          dark:text-black
          [&_>button]:hidden
        "
      >
        <div className="relative h-full overflow-hidden">
          <div className="absolute inset-0">
            <ParticlesPremium
              theme={theme}
              className="absolute inset-0 opacity-35"
            />
            <div className="absolute inset-0 bg-[hsl(var(--background))/0.72] backdrop-blur-[2px] pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))/0.10] via-transparent to-[hsl(var(--primary))/0.06] pointer-events-none" />
          </div>

          {!accepted ? (
            <div className="relative h-full flex items-center justify-center p-4 md:p-6">
              <div className="w-full max-w-[760px] border border-[hsl(var(--border))] bg-[hsl(var(--background))/0.92] backdrop-blur-md shadow-2xl">
                <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--primary))] px-4 py-3 text-primary-foreground flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  <div className="text-sm font-semibold">
                    Copyright, Confidentiality & Use Notice
                  </div>
                </div>

                <div className="p-4 md:p-5 space-y-4 text-sm leading-6 text-[hsl(var(--foreground))/0.9]">
                  <div className="flex items-start gap-3">
                    <BadgeInfo className="h-4 w-4 mt-1 shrink-0 text-[hsl(var(--primary))]" />
                    <p className="text-justify">
                      SaiDam ERP, including its modules, workflows, layouts,
                      design structure, business logic, screens, reports,
                      records, documentation, branding elements, and related
                      software assets, is a proprietary internal business
                      system.
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <Lock className="h-4 w-4 mt-1 shrink-0 text-[hsl(var(--primary))]" />
                    <p className="text-justify">
                      All intellectual property rights, usage rights,
                      configuration logic, source implementations, interface
                      patterns, and platform content are reserved by the
                      rightful owner(s). Unauthorized copying, reproduction,
                      redistribution, reverse engineering, imitation, external
                      sharing, resale, or reuse of the system in full or in part
                      is strictly prohibited unless expressly approved in
                      writing.
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck className="h-4 w-4 mt-1 shrink-0 text-[hsl(var(--primary))]" />
                    <p className="text-justify">
                      This application is intended only for authorized users for
                      approved operational and management purposes. Access to
                      the platform does not grant ownership, transfer rights,
                      reuse rights, or permission to duplicate any part of the
                      system, its data structures, functional flow, or
                      presentation layer.
                    </p>
                  </div>

                  <div className="border border-[hsl(var(--border))] bg-[hsl(var(--foreground))/0.04] px-3 py-3 text-xs leading-5 text-center">
                    By clicking <span className="font-semibold">OK</span>, the
                    user acknowledges this notice and proceeds to view the
                    platform information screen.
                  </div>

                  <div className="pt-1 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-none"
                      onClick={() => onOpenChange(false)}
                    >
                      Close
                    </Button>
                    <Button
                      type="button"
                      className="rounded-none"
                      onClick={() => setAccepted(true)}
                    >
                      OK
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative h-full overflow-y-auto">
              <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--primary))/0.16] backdrop-blur-md">
                <div className="px-4 py-3 md:px-5 md:py-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 md:gap-4 min-w-0 flex-1">
                    <div className="shrink-0 p-1.5 border border-white/20 bg-white/10 backdrop-blur-md shadow-sm">
                      <img
                        src="/assets/icons/SaiDami.png"
                        alt="SaiDam"
                        className="h-12 w-12 object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <DialogHeader className="text-left space-y-0">
                        <DialogTitle className="text-sm md:text-base font-semibold truncate text-[hsl(var(--foreground))]">
                          SaiDam ERP
                        </DialogTitle>
                        <DialogDescription className="text-xs mt-1 text-[hsl(var(--foreground))/0.82] dark:text-white">
                          Enterprise Resource Planning platform with Vessel
                          Management System as the first delivery layer.
                        </DialogDescription>
                      </DialogHeader>
                    </div>
                  </div>

                  <IconButton
                    title="Close"
                    onClick={() => onOpenChange(false)}
                    className="shrink-0 bg-white/10 border-white/20 text-[hsl(var(--foreground))] backdrop-blur-md"
                  >
                    <X className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>

              <div className="p-3 md:p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SectionCard title="About the Project" icon={Building2}>
                    SaiDam ERP is being developed as an integrated enterprise
                    platform for structured operations, workflow control,
                    visibility, and process management across business
                    functions. The first major layer of implementation is the{" "}
                    <span className="font-medium text-[hsl(var(--foreground))]">
                      Vessel Management System (VMS)
                    </span>
                    , built to support vessel-centric processes in a unified
                    application environment.
                  </SectionCard>

                  <SectionCard title="VMS Scope" icon={ShipWheel}>
                    VMS is designed as the operational backbone for marine and
                    fleet workflows, bringing together maintenance, procurement,
                    crewing, reporting, compliance, and related support
                    processes for organization, business unit, and vessel-level
                    operations.
                  </SectionCard>
                </div>

                <SectionCard title="Functional Areas" icon={Layers3}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {modules.map(({ title, subtitle, Icon }) => (
                      <div
                        key={title}
                        className="
                          border border-[hsl(var(--border))]
                          bg-[hsl(var(--foreground))/0.05]
                          px-3 py-3 rounded-none
                          transition-colors
                          hover:bg-[hsl(var(--foreground))/0.08]
                        "
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Icon className="h-4 w-4 text-[hsl(var(--primary))] dark:text-black" />
                          <div className="text-sm font-semibold text-[hsl(var(--foreground))] dark:text-black">
                            {title}
                          </div>
                        </div>
                        <div className="text-xs text-[hsl(var(--foreground))/0.72] leading-5">
                          {subtitle}
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard title="Disclaimer" icon={ShieldCheck}>
                  <div className="space-y-3">
                    <p>
                      This application is intended for authorized organizational
                      use for managing enterprise and vessel-related workflows
                      through a structured, module-driven platform.
                    </p>

                    <p>
                      The system supports operational coordination, process
                      visibility, approvals, records, reporting, and
                      administrative control across connected business areas
                      including PMS, Procurement, Crewing, Reporting, and
                      related VMS functions.
                    </p>

                    <p>
                      Access, actions, and visibility within the platform are
                      governed by configured permissions, workflow roles, and
                      module-level authorization controls as defined by the
                      organization.
                    </p>

                    <p>
                      All information, layouts, workflows, reports, records,
                      system design elements, and related software assets form
                      part of the internal business system and shall not be
                      copied, reproduced, redistributed, or reused without
                      proper authorization from the rightful owner(s).
                    </p>
                  </div>
                </SectionCard>

                <SectionCard title="Contact">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="mailto:welcome@saidam.com"
                      className="font-medium text-[hsl(var(--primary))] underline underline-offset-2 dark:text-black"
                    >
                      welcome@saidam.com
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="
                        inline-flex items-center gap-1
                        h-7 px-2
                        border border-[hsl(var(--border))]
                        bg-[hsl(var(--foreground))/0.05]
                        hover:bg-[hsl(var(--foreground))/0.08]
                        text-[12px]
                        transition-colors
                      "
                      title="Copy email"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? "Copied" : "Copy"}
                    </button>

                    {copied ? (
                      <span className="text-xs text-[hsl(var(--primary))] font-medium">
                        Email ID copied
                      </span>
                    ) : null}
                  </div>
                </SectionCard>

                <SectionCard title="Platform Note">
                  SaiDam ERP is being delivered in layers, with VMS as the first
                  operational foundation. Additional modules, process coverage,
                  integrations, and enterprise controls will continue to expand
                  within the same platform architecture.
                </SectionCard>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
