// hrm-frontend/src/hooks/useDrawer.ts
"use client";

import { useCallback, useState } from "react";

export type DrawerState<T> = {
  open: boolean;
  payload: T;
  show: (payload?: T) => void;
  hide: () => void;
  setPayload: (payload: T) => void;
};

export function useDrawer<T>(initialPayload: T): DrawerState<T> {
  const [open, setOpen] = useState(false);
  const [payload, setPayload] = useState<T>(initialPayload);

  const show = useCallback((next?: T) => {
    if (typeof next !== "undefined") setPayload(next);
    setOpen(true);
  }, []);

  const hide = useCallback(() => setOpen(false), []);

  return { open, payload, show, hide, setPayload };
}
