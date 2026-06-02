"use client";

import React, { useMemo } from "react";
import SmartTimeline, {
  type TimelineItem,
} from "@/compos/other/SmartTimeline";

import {
  CheckCircle2,
  AlertTriangle,
  FileText,
  Wallet,
  BadgeCheck,
  Plane,
  HandCoins,
} from "lucide-react";

export default function MyActivityTimeline({
  className,
}: {
  className?: string;
}) {
  const items = useMemo<TimelineItem[]>(
    () => [
      {
        id: "t1",
        title: "Timesheet submitted",
        sub: "Week 49 • 40h • waiting manager review",
        time: "Today • 10:12",
        tone: "ok",
        icon: CheckCircle2,
        href: "/peoplehr/timesheet",
      },
      {
        id: "t2",
        title: "Leave request",
        sub: "2 days • pending approval",
        time: "Yesterday • 19:40",
        tone: "warn",
        icon: Plane,
        href: "/peoplehr/leaves",
      },
      {
        id: "t3",
        title: "Claim reimbursement",
        sub: "Travel claim • upload documents",
        time: "2 days ago • 14:08",
        tone: "warn",
        icon: HandCoins,
        href: "/peoplehr/claims",
      },
      {
        id: "t4",
        title: "Policy acknowledgment due",
        sub: "Security policy • due today",
        time: "2 days ago • 09:10",
        tone: "bad",
        icon: AlertTriangle,
        href: "/peoplehr/policies",
      },
      {
        id: "t5",
        title: "Payslip available",
        sub: "Dec 2025 • download now",
        time: "3 days ago • 11:00",
        tone: "info",
        icon: Wallet,
        href: "/peoplehr/payroll/payslips",
      },
      {
        id: "t6",
        title: "Document verified",
        sub: "KYC • verified by HR Ops",
        time: "Last week",
        tone: "ok",
        icon: BadgeCheck,
        href: "/peoplehr/documents",
      },
      {
        id: "t7",
        title: "Letter generated",
        sub: "Employment letter • ready",
        time: "Last week",
        tone: "info",
        icon: FileText,
        href: "/peoplehr/letters",
      },
    ],
    []
  );

  return (
    <SmartTimeline
      title="My Activity"
      subtitle="Timeline of your actions and pending items"
      items={items}
      className={className}
    />
  );
}
