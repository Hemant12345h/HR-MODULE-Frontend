// src\compos\other\LexicalPaginatedA4.tsx

"use client";

import React, { CSSProperties, useLayoutEffect, useRef, useState } from "react";

type PadMm = { top: number; right: number; bottom: number; left: number };

type Props = {
  children: React.ReactNode;
  landscape?: boolean;
  /** Lexical uses: <figure type="page-break" .../> */
  breakSelector?: string; // default: figure[type="page-break"]
  paddingMm?: Partial<PadMm>; // default matches your pdf margins
  className?: string;
};

const DFT_PAD: PadMm = { top: 12, right: 10, bottom: 12, left: 10 };

function mmSize(landscape?: boolean) {
  return landscape
    ? { w: "297mm", h: "210mm" }
    : { w: "210mm", h: "297mm" };
}

async function waitForImages(el: HTMLElement) {
  const imgs = Array.from(el.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) =>
      (img as HTMLImageElement).complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            (img as HTMLImageElement).onload = () => resolve();
            (img as HTMLImageElement).onerror = () => resolve();
          }),
    ),
  );
}

export default function PaginatedA4({
  children,
  landscape,
  breakSelector = 'figure[type="page-break"]',
  paddingMm,
  className,
}: Props) {
  const srcRef = useRef<HTMLDivElement | null>(null);
  const [pages, setPages] = useState<string[]>([]);

  useLayoutEffect(() => {
    let cancelled = false;

    const run = async () => {
      const src = srcRef.current;
      if (!src) return;

      // wait fonts + images so measurements are stable
      try {
        // @ts-ignore
        await (document as any).fonts?.ready;
      } catch {}
      await waitForImages(src);

      const pad: PadMm = { ...DFT_PAD, ...(paddingMm || {}) };
      const { w, h } = mmSize(landscape);

      // hidden measuring page
      const measure = document.createElement("div");
      measure.style.position = "fixed";
      measure.style.left = "-100000px";
      measure.style.top = "0";
      measure.style.width = w;
      measure.style.height = h;
      measure.style.boxSizing = "border-box";
      measure.style.padding = `${pad.top}mm ${pad.right}mm ${pad.bottom}mm ${pad.left}mm`;
      measure.style.background = "#fff";
      measure.style.overflow = "hidden";
      measure.style.visibility = "hidden";
      measure.style.pointerEvents = "none";

      document.body.appendChild(measure);

      // pick a stable “root” so ancestor classes still apply
      const root = (src.firstElementChild as HTMLElement) || src;
      const pageRootTemplate =
        root !== src ? (root.cloneNode(false) as HTMLElement) : null;

      const nodes = Array.from((root !== src ? root : src).childNodes);

      const out: string[] = [];

      const newPageRoot = () => {
        const r = pageRootTemplate
          ? (pageRootTemplate.cloneNode(false) as HTMLElement)
          : document.createElement("div");
        return r;
      };

      let pageRoot = newPageRoot();
      measure.innerHTML = "";
      measure.appendChild(pageRoot);

      const flushPage = () => {
        const hasContent = pageRoot.childNodes.length > 0;
        if (!hasContent) return;
        out.push(pageRoot.outerHTML);
      };

      for (const n of nodes) {
        if (cancelled) break;

        // manual page break marker
        if (
          n.nodeType === 1 &&
          (n as HTMLElement).matches?.(breakSelector)
        ) {
          flushPage();
          pageRoot = newPageRoot();
          measure.innerHTML = "";
          measure.appendChild(pageRoot);
          continue;
        }

        const clone = n.cloneNode(true) as ChildNode;
        pageRoot.appendChild(clone);

        // overflow? move to next page (block-level pagination)
        if (measure.scrollHeight > measure.clientHeight) {
          pageRoot.removeChild(clone);

          flushPage();

          pageRoot = newPageRoot();
          measure.innerHTML = "";
          measure.appendChild(pageRoot);

          pageRoot.appendChild(clone);

          // if still overflowing (single element taller than a page), we keep it as-is
        }
      }

      flushPage();

      document.body.removeChild(measure);

      if (!cancelled) setPages(out.length ? out : [root.outerHTML]);
    };

    run();

    // re-paginate on resize (zoom / layout changes)
    const ro = new ResizeObserver(() => run());
    if (srcRef.current) ro.observe(srcRef.current);
    window.addEventListener("resize", run);

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", run);
    };
  }, [children, landscape, breakSelector, JSON.stringify(paddingMm || {})]);

  const { w, h } = mmSize(landscape);

  const pageStyle: CSSProperties = {
    width: w,
    height: h,
    background: "#fff",
    margin: "0 auto 12px",
    boxSizing: "border-box",
  };

  return (
    <>
      {/* hidden source (only for measuring) */}
      <div
        ref={srcRef}
        style={{ position: "fixed", left: "-100000px", top: 0, width: w }}
      >
        {children}
      </div>

      {/* visible pages */}
      <div className={className}>
        {pages.map((html, i) => (
          <div key={i} data-pdf-page style={pageStyle}>
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        ))}
      </div>
    </>
  );
}