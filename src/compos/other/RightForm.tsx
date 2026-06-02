"use client";

import { motion, AnimatePresence } from "framer-motion";
import { type ReactNode } from "react";

interface RightFormProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
  width?: string;
}

function hasRenderableTitle(t: ReactNode) {
  if (t === null || t === undefined || t === false) return false;
  if (typeof t === "string") return t.trim().length > 0;
  return true; // JSX/number/etc.
}

export default function RightForm({
  isOpen,
  onClose,
  title,
  headerRight,
  children,
  width = "800px",
}: RightFormProps) {
  const showHeader = hasRenderableTitle(title);

  const overlayTransition = { duration: 0.22, ease: "easeInOut" as const };
  const panelTransition = { type: "spring" as const, stiffness: 320, damping: 34, mass: 0.9 };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex justify-end">
          {/* Overlay */}
          <motion.div
            className="absolute inset-0 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: overlayTransition }}
            exit={{ opacity: 0, transition: overlayTransition }}
            onClick={onClose}
          />

          {/* PANEL */}
          <motion.div
            key="rightForm"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={panelTransition}
            className="
              relative h-full
              bg-[hsl(var(--card))]
              border-l border-[hsl(var(--border))]
              shadow-xl
              flex flex-col
              max-w-full
              will-change-transform
            "
            style={{ width }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER (only if title exists) */}
            {showHeader && (
              <div
                className="
                  flex justify-between items-center
                  px-6 py-1
                  border-b border-[hsl(var(--border))]
                  bg-[hsl(var(--primary))]
                  text-[hsl(var(--primary-foreground))]
                "
              >
                <h2 className="text-lg font-semibold">{title}</h2>

                <div className="flex items-center gap-3">
                  {headerRight}
                  <button
                    className="text-3xl font-bold hover:text-[hsl(var(--muted))]"
                    onClick={onClose}
                    aria-label="Close"
                    type="button"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            {/* CONTENT */}
            <div
              className="
                flex-1 min-h-0
                overflow-y-auto
                scrollbar-thin
                scrollbar-thumb-[hsl(var(--border))]
                scrollbar-track-transparent
              "
            >
              <div className="min-h-0 h-full">{children}</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
