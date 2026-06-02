// DataTablePro/utils/animation.ts
// Central animation presets for framer-motion

import { Variants } from "framer-motion";

/* -------------------------------------------------------
   Fade In (used for popups, menus, filter dropdown)
------------------------------------------------------- */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.15, ease: "easeOut" },
  },
};

/* -------------------------------------------------------
   Fade + Slide Down (filter popup)
------------------------------------------------------- */
export const fadeSlideDown: Variants = {
  hidden: { opacity: 0, y: -4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.15, ease: "easeOut" },
  },
};

/* -------------------------------------------------------
   Row Highlight Animation
------------------------------------------------------- */
export const rowHighlight: Variants = {
  initial: { backgroundColor: "rgba(0,0,0,0)" },
  active: {
    backgroundColor: "rgba(74, 222, 128, 0.25)",
    transition: { duration: 0.2 },
  },
};

/* -------------------------------------------------------
   Sort Icon Rotate
------------------------------------------------------- */
export const sortRotateUp: Variants = {
  hidden: { rotate: 0 },
  visible: { rotate: -180, transition: { duration: 0.15 } },
};

export const sortRotateDown: Variants = {
  hidden: { rotate: 0 },
  visible: { rotate: 180, transition: { duration: 0.15 } },
};

/* -------------------------------------------------------
   Action Menu Pop
------------------------------------------------------- */
export const scalePop: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.12, ease: "easeOut" },
  },
};
