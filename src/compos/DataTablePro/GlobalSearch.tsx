"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { motion } from "framer-motion";
import { fadeSlideDown } from "./utils/animation";

interface GlobalSearchProps {
  value: string;
  onChange: (val: string) => void;
}

export default function GlobalSearch({ value, onChange }: GlobalSearchProps) {
  const [input, setInput] = useState(value);
  const firstRun = useRef(true);

  useEffect(() => {
    setInput(value);
  }, [value]);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    if (input === value) return;

    const t = setTimeout(() => onChange(input), 300);
    return () => clearTimeout(t);
  }, [input, value, onChange]);

  return (
    <motion.div
      variants={fadeSlideDown}
      initial="hidden"
      animate="visible"
      className="
        flex items-center gap-2 px-3 py-2 mb-2 
        bg-[hsl(var(--card))] border rounded-lg shadow-sm
      "
    >
      <Search size={16} className="opacity-70" />

      <input
        className="flex-1 bg-transparent outline-none text-sm"
        placeholder="Search everything..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      {input && (
        <button
          onClick={() => setInput("")}
          className="p-1 hover:bg-[hsl(var(--muted))] rounded"
        >
          <X size={14} />
        </button>
      )}
    </motion.div>
  );
}
