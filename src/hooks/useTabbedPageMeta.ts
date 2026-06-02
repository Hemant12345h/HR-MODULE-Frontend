// hrm-frontend/src/hooks/useTabbedPageMeta.ts
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export type PageMeta = { title: string; subtitle?: string };

type Args<K extends string> = {
  initialKey: K;
  metasByKey: Record<K, PageMeta>;
};

export function useTabbedPageMeta<K extends string>({
  initialKey,
  metasByKey,
}: Args<K>) {
  const [activeKey, setActiveKey] = useState<K>(initialKey);

  const [title, setTitle] = useState(metasByKey[initialKey]?.title ?? "");
  const [subtitle, setSubtitle] = useState(
    metasByKey[initialKey]?.subtitle ?? ""
  );

  const applyKey = useCallback(
    (k: K) => {
      setActiveKey(k);
      const m = metasByKey[k];
      setTitle(m?.title ?? "");
      setSubtitle(m?.subtitle ?? "");
    },
    [metasByKey]
  );

  // keep title/subtitle in sync if metas object changes
  useEffect(() => {
    const m = metasByKey[activeKey];
    setTitle(m?.title ?? "");
    setSubtitle(m?.subtitle ?? "");
  }, [activeKey, metasByKey]);

  const setMeta = useCallback((t: string, s?: string) => {
    setTitle(t);
    setSubtitle(s ?? "");
  }, []);

  const meta = useMemo(() => ({ title, subtitle }), [title, subtitle]);

  return { activeKey, applyKey, meta, setMeta };
}
