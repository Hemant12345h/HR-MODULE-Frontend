"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

interface DashboardCardProps {
  title: string;
  value: string | number;
  Icon: any;
  url?: string;
}

export default function DashboardCard({
  title,
  value,
  Icon,
  url = "#",
}: DashboardCardProps) {
  return (
    <motion.div
      whileHover={{
        scale: 1.05,
        rotateX: 6,
        rotateY: -6,
        boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
      }}
      className="
        relative p-5 rounded-2xl border bg-card shadow-md
        transition-all cursor-pointer group overflow-hidden
      "
    >
      {/* Go To Page Button */}
      <a
        href={url}
        className="
          absolute top-3 right-3 p-1 rounded-full bg-primary/10
          hover:bg-primary/20 transition opacity-70 group-hover:opacity-100
        "
      >
        <ArrowUpRight className="w-4 h-4" />
      </a>

      {/* Icon */}
      <Icon className="w-10 h-10 text-primary mb-3" />

      {/* Text */}
      <p className="text-muted-foreground text-xs">{title}</p>
      <h3 className="text-2xl font-bold mt-1">{value}</h3>

      {/* Progress Bar Effect */}
      <motion.div
        initial={{ width: "0%" }}
        whileInView={{ width: "100%" }}
        transition={{ duration: 0.9 }}
        className="h-1 bg-primary rounded-full mt-4"
      />
    </motion.div>
  );
}
