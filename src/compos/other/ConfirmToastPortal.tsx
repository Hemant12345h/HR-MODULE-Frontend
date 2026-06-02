// src/compos/other/ToastPortal.tsx
"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const TOP_Z = 2147483647;

export default function ToastPortal() {
  const [el, setEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let host = document.getElementById("toast-root") as HTMLElement | null;
    if (!host) {
      host = document.createElement("div");
      host.id = "toast-root";
      document.body.appendChild(host);
    }

    // ✅ host must be the top stacking layer
    host.style.position = "fixed";
    host.style.inset = "0";
    host.style.zIndex = String(TOP_Z);
    host.style.pointerEvents = "none"; // allow clicks to pass-through except actual toast

    setEl(host);
  }, []);

  if (!el) return null;

  return createPortal(
    <ToastContainer
      position="bottom-center"
      autoClose={3000}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="colored"
      style={{ zIndex: TOP_Z, pointerEvents: "auto" }} // ✅ clickable toasts
    />,
    el
  );
}
