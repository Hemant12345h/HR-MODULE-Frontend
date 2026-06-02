// src/compos/other/PdfViewer.tsx
"use client";

import React, {
  useMemo,
  useRef,
  ReactNode,
  CSSProperties,
  useEffect,
  useState,
} from "react";
import {
  Printer,
  Download as DownloadIcon,
  X,
  ExternalLink,
} from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import IconButton from "@/compos/other/IconButton";
import LoaderCentered from "@/compos/other/LoaderCentered";

export type PdfColumn<T = any> = {
  key: string;
  header?: string;
  label?: string;
  value?: string;
  kind?: string;
  render?: (row: T, rowIndex: number) => ReactNode;
  format?: (value: any, row: T, rowIndex: number) => ReactNode;
  align?: "left" | "center" | "right";
  thClassName?: string;
  tdClassName?: string;
};

interface PdfViewerProps<T = any> {
  title?: string;
  subtitle?: string;
  headerContent?: ReactNode;
  src?: string;
  children?: ReactNode;
  columns?: PdfColumn<T>[];
  rows?: T[];
  footerNote?: string;
  landscape?: boolean;
  onClose?: () => void;
  allowOpenExternal?: boolean;
  appendPdfUrls?: string[];
  appendPdfFetchInit?: RequestInit;
}

function safeStr(v: any) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "string") return v.trim() || "—";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  try {
    return String(v);
  } catch {
    return "—";
  }
}

function renderCell<T>(col: PdfColumn<T>, row: T, idx: number) {
  if (col.kind === "index") return idx + 1;
  if (col.render) return col.render(row, idx);

  const key = (col.value || col.key) as keyof T;
  const raw = (row as any)?.[key];
  if (col.format) return col.format(raw, row, idx);
  return safeStr(raw);
}

function headerText(col: PdfColumn<any>) {
  return col.header || col.label || col.key;
}

function alignClass(align?: PdfColumn["align"]) {
  if (align === "right") return "text-right";
  if (align === "center") return "text-center";
  return "text-left";
}

function sleep(ms = 0) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function getCanvasScale() {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  if (dpr >= 2) return 1.35;
  if (dpr > 1) return 1.2;
  return 1.05;
}

function AutoTableDoc<T>({
  title,
  subtitle,
  columns,
  rows,
  footerNote,
}: {
  title: string;
  subtitle?: string;
  columns: PdfColumn<T>[];
  rows: T[];
  footerNote?: string;
}) {
  return (
    <div className="p-4">
      <div className="border-b pb-2 mb-3">
        <div className="text-[15px] font-semibold leading-tight">{title}</div>
        {subtitle ? (
          <div className="text-[11px] text-gray-600 mt-1">{subtitle}</div>
        ) : null}
      </div>

      <div className="border">
        <table className="w-full text-[11px] leading-[14px]">
          <thead className="border-b bg-gray-50">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={[
                    "p-2 font-semibold align-top break-words",
                    alignClass(c.align),
                    c.thClassName || "",
                  ].join(" ")}
                >
                  {headerText(c)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length ? (
              rows.map((r, ri) => (
                <tr key={ri} className="border-b last:border-b-0">
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={[
                        "p-2 align-top break-words",
                        alignClass(c.align),
                        c.tdClassName || "",
                      ].join(" ")}
                    >
                      {renderCell(c as any, r as any, ri)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-6 text-center text-gray-500"
                >
                  No rows.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {footerNote ? (
        <div className="mt-3 pt-2 border-t text-[10px] text-gray-600">
          {footerNote}
        </div>
      ) : null}
    </div>
  );
}

function u8ToArrayBuffer(u8: Uint8Array): ArrayBuffer {
  return u8.buffer.slice(
    u8.byteOffset,
    u8.byteOffset + u8.byteLength,
  ) as ArrayBuffer;
}

async function fetchPdfArrayBuffer(url: string, init?: RequestInit) {
  const r = await fetch(url, {
    ...init,
    credentials: init?.credentials ?? "include",
  });
  if (!r.ok) throw new Error(`Failed to fetch PDF: ${r.status}`);
  return await r.arrayBuffer();
}

async function mergePdfBuffers(
  basePdf: ArrayBuffer,
  appendPdfs: ArrayBuffer[],
) {
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();

  const add = async (ab: ArrayBuffer) => {
    if (!ab || !ab.byteLength) return;
    const src = await PDFDocument.load(ab);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  };

  await add(basePdf);
  for (const ab of appendPdfs) await add(ab);

  const bytes = await out.save();
  return bytes;
}

function addPdfFooter(
  pdf: jsPDF,
  pageNo: number,
  totalPages: number,
  logoBase64?: string,
) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const y = pageHeight - 5;

  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);

  pdf.text("Generated by", 10, y);

  if (logoBase64) {
    // square logo, moved slightly down
    pdf.addImage(logoBase64, "PNG", 29, y - 3,5, 5);
    pdf.text("MarinaVex", 36, y);
  } else {
    pdf.text("MarinaVex", 31, y);
  }

  pdf.text(`Page ${pageNo} of ${totalPages}`, pageWidth - 10, y, {
    align: "right",
  });

  pdf.setTextColor(0, 0, 0);
}

export default function PdfViewer<T = any>({
  title,
  subtitle = "",
  headerContent,
  src,
  children,
  columns,
  rows,
  footerNote = "",
  landscape = false,
  onClose,
  allowOpenExternal = true,
  appendPdfUrls = [],
  appendPdfFetchInit,
}: PdfViewerProps<T>) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const customHeaderContent = headerContent;
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("Processing...");
  const [busySubLabel, setBusySubLabel] = useState("");
  const [brandLogoBase64, setBrandLogoBase64] = useState<string>("");

  const titleText = typeof title === "string" ? title.trim() : "";
  const showTopBar = !!titleText;

  useEffect(() => {
    if (src) setIframeKey((k) => k + 1);
  }, [src]);

  useEffect(() => {
    let alive = true;

    fetch("/assets/other/logolight.png")
      .then((r) => r.blob())
      .then(
        (blob) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || ""));
            reader.readAsDataURL(blob);
          }),
      )
      .then((data) => {
        if (alive) setBrandLogoBase64(data);
      })
      .catch(() => {
        if (alive) setBrandLogoBase64("");
      });

    return () => {
      alive = false;
    };
  }, []);

  const hasAuto = !!columns?.length && !!rows;

  const printable = useMemo(() => {
    if (children) return children;
    if (hasAuto) {
      return customHeaderContent ? (
        <div className="p-4">{customHeaderContent}</div>
      ) : (
        <AutoTableDoc
          title={titleText || "Document"}
          subtitle={subtitle}
          columns={columns as any}
          rows={(rows || []) as any}
          footerNote={footerNote}
        />
      );
    }
    return (
      <div className="p-4 bg-[hsl(var(--background))]">
        <div className="text-[15px] font-semibold">
          {titleText || "Document"}
        </div>
        {subtitle ? (
          <div className="text-[11px] text-gray-600">{subtitle}</div>
        ) : null}
        <div className="mt-4 text-[11px] text-gray-500">No content.</div>
      </div>
    );
  }, [children, hasAuto, columns, rows, titleText, subtitle, footerNote]);

  const clearBusy = () => {
    setBusy(false);
    setBusyLabel("Processing...");
    setBusySubLabel("");
  };

  const buildPdf = async (
    onProgress?: (label: string, sublabel: string) => void,
  ): Promise<jsPDF | null> => {
    const element = contentRef.current;
    if (!element) return null;

    const imgs = Array.from(
      element.querySelectorAll("img"),
    ) as HTMLImageElement[];
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }),
      ),
    );

    const pdf = new jsPDF({
      orientation: landscape ? "landscape" : "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
      putOnlyUsedFonts: true,
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const scale = getCanvasScale();

    const pageContentEls = Array.from(
      element.querySelectorAll<HTMLElement>("[data-lpv-page-content]"),
    );

    if (pageContentEls.length) {
      for (let i = 0; i < pageContentEls.length; i++) {
        if (i > 0) pdf.addPage();

        onProgress?.(
          "Rendering PDF...",
          `${Math.round((i / pageContentEls.length) * 100)}% • Page ${i + 1} of ${pageContentEls.length}`,
        );
        await sleep(0);

        const canvas = await html2canvas(pageContentEls[i], {
          scale,
          useCORS: true,
          allowTaint: false,
          imageTimeout: 10000,
          backgroundColor: "#ffffff",
          logging: false,
          removeContainer: true,
        });

        const img = canvas.toDataURL("image/jpeg", 0.82);

        pdf.addImage(
          img,
          "JPEG",
          0,
          0,
          pageWidth,
          pageHeight,
          undefined,
          "FAST",
        );

        addPdfFooter(pdf, i + 1, pageContentEls.length, brandLogoBase64);
      }

      return pdf;
    }

    const pageEls = Array.from(
      element.querySelectorAll<HTMLElement>("[data-lpv-page]"),
    );

    if (pageEls.length) {
      for (let i = 0; i < pageEls.length; i++) {
        if (i > 0) pdf.addPage();

        onProgress?.(
          "Rendering PDF...",
          `${Math.round((i / pageEls.length) * 100)}% • Page ${i + 1} of ${pageEls.length}`,
        );
        await sleep(0);

        const canvas = await html2canvas(pageEls[i], {
          scale,
          useCORS: true,
          allowTaint: false,
          imageTimeout: 10000,
          backgroundColor: "#ffffff",
          logging: false,
          removeContainer: true,
        });

        const img = canvas.toDataURL("image/jpeg", 0.82);

        pdf.addImage(
          img,
          "JPEG",
          0,
          0,
          pageWidth,
          pageHeight,
          undefined,
          "FAST",
        );

        addPdfFooter(pdf, i + 1, pageEls.length, brandLogoBase64);
      }

      return pdf;
    }

    const w = Math.max(element.scrollWidth, element.clientWidth);
    const h = Math.max(element.scrollHeight, element.clientHeight);

    onProgress?.("Rendering PDF...", "0% • Capturing content");
    await sleep(0);

    const canvas = await html2canvas(element, {
      scale,
      width: w,
      height: h,
      windowWidth: w,
      windowHeight: h,
      useCORS: true,
      allowTaint: false,
      imageTimeout: 10000,
      backgroundColor: "#ffffff",
      logging: false,
      removeContainer: true,
    });

    const marginTop = 12;
    const marginBottom = 12;
    const marginSide = 10;

    const contentHeightMm = pageHeight - marginTop - marginBottom;
    const imgWidthPx = canvas.width;
    const imgHeightPx = canvas.height;
    const mmScale = (pageWidth - marginSide * 2) / imgWidthPx;
    const pageHeightPx = contentHeightMm / mmScale;

    let remainingHeight = imgHeightPx;
    let startY = 0;
    const pages: { img: string; hPx: number }[] = [];

    while (remainingHeight > 0) {
      const sliceH = Math.min(pageHeightPx, remainingHeight);
      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = imgWidthPx;
      sliceCanvas.height = sliceH;

      const ctx = sliceCanvas.getContext("2d")!;
      ctx.drawImage(
        canvas,
        0,
        startY,
        imgWidthPx,
        sliceH,
        0,
        0,
        imgWidthPx,
        sliceH,
      );

      pages.push({
        img: sliceCanvas.toDataURL("image/jpeg", 0.82),
        hPx: sliceH,
      });

      remainingHeight -= pageHeightPx;
      startY += pageHeightPx;
    }

    const totalPages = pages.length || 1;

    for (let i = 0; i < pages.length; i++) {
      if (i > 0) pdf.addPage();

      onProgress?.(
        "Rendering PDF...",
        `${Math.round((i / totalPages) * 100)}% • Page ${i + 1} of ${totalPages}`,
      );
      await sleep(0);

      const hMm = pages[i].hPx * mmScale;

      pdf.addImage(
        pages[i].img,
        "JPEG",
        marginSide,
        marginTop,
        pageWidth - marginSide * 2,
        hMm,
        undefined,
        "FAST",
      );

      addPdfFooter(pdf, i + 1, totalPages, brandLogoBase64);
    }

    return pdf;
  };

  const handlePrint = async () => {
    if (busy) return;

    if (src) {
      const win = window.open(src, "_blank", "noopener,noreferrer");
      if (win) win.focus();
      return;
    }

    setBusy(true);
    setBusyLabel("Preparing print...");
    setBusySubLabel("Please wait");

    try {
      const pdf = await buildPdf((label, sublabel) => {
        setBusyLabel(label);
        setBusySubLabel(sublabel);
      });
      if (!pdf) {
        clearBusy();
        return;
      }

      if (!appendPdfUrls?.length) {
        setBusyLabel("Opening print preview...");
        setBusySubLabel("Please wait");

        pdf.autoPrint();
        const blobUrl = pdf.output("bloburl");
        const win = window.open(blobUrl);
        if (win) win.focus();

        setTimeout(() => clearBusy(), 1200);
        return;
      }

      try {
        setBusyLabel("Appending PDFs...");
        setBusySubLabel(`0% • ${appendPdfUrls.length} file(s)`);

        const baseAb = pdf.output("arraybuffer") as ArrayBuffer;

        const appended: (ArrayBuffer | null)[] = [];
        for (let i = 0; i < appendPdfUrls.length; i++) {
          setBusySubLabel(
            `${Math.round((i / appendPdfUrls.length) * 100)}% • File ${i + 1} of ${appendPdfUrls.length}`,
          );
          try {
            appended.push(
              await fetchPdfArrayBuffer(appendPdfUrls[i], appendPdfFetchInit),
            );
          } catch {
            appended.push(null);
          }
          await sleep(0);
        }

        const appendAbs = appended.filter(Boolean) as ArrayBuffer[];
        const mergedU8 = await mergePdfBuffers(baseAb, appendAbs);
        const mergedAb = u8ToArrayBuffer(mergedU8);
        const url = URL.createObjectURL(
          new Blob([mergedAb], { type: "application/pdf" }),
        );

        setBusyLabel("Opening print preview...");
        setBusySubLabel("Please wait");

        const win = window.open(url, "_blank", "noopener,noreferrer");
        if (win) win.focus();

        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setTimeout(() => clearBusy(), 1200);
      } catch {
        pdf.autoPrint();
        const blobUrl = pdf.output("bloburl");
        const win = window.open(blobUrl);
        if (win) win.focus();
        setTimeout(() => clearBusy(), 1200);
      }
    } catch {
      clearBusy();
    }
  };

  const handleDownload = async () => {
    if (busy) return;

    if (src) {
      const a = document.createElement("a");
      a.href = src;
      a.target = "_blank";
      a.rel = "noreferrer";
      a.click();
      return;
    }

    setBusy(true);
    setBusyLabel("Preparing PDF...");
    setBusySubLabel("Please wait");

    try {
      const pdf = await buildPdf((label, sublabel) => {
        setBusyLabel(label);
        setBusySubLabel(sublabel);
      });
      if (!pdf) {
        clearBusy();
        return;
      }

      if (!appendPdfUrls?.length) {
        setBusyLabel("Saving PDF...");
        setBusySubLabel(`100% • ${titleText || "document"}`);
        await sleep(30);
        await pdf.save(`${titleText || "document"}.pdf`, {
          returnPromise: true,
        } as any);
        clearBusy();
        return;
      }

      try {
        setBusyLabel("Appending PDFs...");
        setBusySubLabel(`0% • ${appendPdfUrls.length} file(s)`);

        const baseAb = pdf.output("arraybuffer") as ArrayBuffer;

        const appended: (ArrayBuffer | null)[] = [];
        for (let i = 0; i < appendPdfUrls.length; i++) {
          setBusySubLabel(
            `${Math.round((i / appendPdfUrls.length) * 100)}% • File ${i + 1} of ${appendPdfUrls.length}`,
          );
          try {
            appended.push(
              await fetchPdfArrayBuffer(appendPdfUrls[i], appendPdfFetchInit),
            );
          } catch {
            appended.push(null);
          }
          await sleep(0);
        }

        const appendAbs = appended.filter(Boolean) as ArrayBuffer[];
        const mergedU8 = await mergePdfBuffers(baseAb, appendAbs);

        setBusyLabel("Saving PDF...");
        setBusySubLabel(`100% • ${titleText || "document"}`);

        const mergedAb = u8ToArrayBuffer(mergedU8);
        const url = URL.createObjectURL(
          new Blob([mergedAb], { type: "application/pdf" }),
        );

        const a = document.createElement("a");
        a.href = url;
        a.download = `${titleText || "document"}.pdf`;
        a.click();

        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        clearBusy();
      } catch {
        setBusyLabel("Saving PDF...");
        setBusySubLabel(`100% • ${titleText || "document"}`);
        await sleep(30);
        await pdf.save(`${titleText || "document"}.pdf`, {
          returnPromise: true,
        } as any);
        clearBusy();
      }
    } catch {
      clearBusy();
    }
  };

  const contentStyle: CSSProperties = {
    width: "100%",
    maxWidth: landscape ? "297mm" : "210mm",
    minHeight: landscape ? "210mm" : "297mm",
    margin: "0 auto",
    backgroundColor: "#ffffff",
  };

  return (
    <div className="relative w-full h-full bg-[hsl(var(--background))] z-50 flex flex-col">
      {showTopBar ? (
        <div className="no-print border-b pb-3 px-3 h-8 flex items-center justify-between gap-2 mb-2 pt-3">
          <p className="text-sm">
            {src ? titleText : "Best fit paper size"}{" "}
            {src ? null : <span className="font-semibold">A4</span>}
          </p>

          <div className="flex gap-2">
            {allowOpenExternal && src ? (
              <IconButton
                onClick={() => {
                  const win = window.open(src, "_blank", "noopener,noreferrer");
                  if (win) win.focus();
                }}
                title="Open in new tab"
                disabled={busy}
              >
                <ExternalLink className="w-3 h-3" />
              </IconButton>
            ) : null}

            <IconButton onClick={handlePrint} title="Print" disabled={busy}>
              <Printer className="w-3 h-3" />
            </IconButton>

            <IconButton
              onClick={handleDownload}
              title="Download"
              disabled={busy}
            >
              <DownloadIcon className="w-3 h-3" />
            </IconButton>

            <IconButton
              onClick={() => onClose?.()}
              title="Close"
              danger
              disabled={busy}
            >
              <X className="w-3 h-3" />
            </IconButton>
          </div>
        </div>
      ) : null}

      <div className="flex-1 min-h-0 overflow-auto">
        {src ? (
          <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden h-full">
            <iframe
              key={iframeKey}
              src={`${src}#toolbar=0&navpanes=0&scrollbar=0`}
              title={titleText || "PDF"}
              className="w-full h-full"
            />
          </div>
        ) : (
          <div ref={contentRef} style={contentStyle} className="bg-white">
            {printable}
          </div>
        )}
      </div>

      {busy ? (
        <LoaderCentered
          overlay
          opacity={0.72}
          label={busyLabel}
          sublabel={busySubLabel}
        />
      ) : null}
    </div>
  );
}
