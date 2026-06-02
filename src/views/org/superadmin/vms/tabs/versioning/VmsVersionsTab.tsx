// src/views/org/superadmin/vms/tabs/versioning/VmsVersionsTab.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import SearchInput from "@/compos/other/SearchInput";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { Button } from "@/components/ui/button";
import {
  checkVersion,
  downloadAsset,
  getReleaseDetail,
  listReleases,
  setLatestRelease,
} from "./versioning.api";
import type { VmsVersionDetail, VmsVersionGridRow } from "./versioning.types";
import VmsVersionsGrid from "./VmsVersionsGrid";
import VmsVersionUploadDrawer from "./VmsVersionUploadDrawer";

const MODULE_CODE = "VMS_DESKTOP_OFFLINE";
const PLATFORM_CODE = "windows";

function fmtBytes(n?: number | null) {
  const v = Number(n || 0);
  if (!v) return "—";
  if (v >= 1024 * 1024 * 1024) return `${(v / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (v >= 1024 * 1024) return `${(v / (1024 * 1024)).toFixed(2)} MB`;
  if (v >= 1024) return `${(v / 1024).toFixed(2)} KB`;
  return `${v} B`;
}

export default function VmsVersionsTab() {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<VmsVersionGridRow[]>([]);
  const [selected, setSelected] = useState<VmsVersionGridRow | null>(null);
  const [detail, setDetail] = useState<VmsVersionDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const reqSeq = useRef(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const [latestFull, setLatestFull] = useState<any>(null);
  const [latestMini, setLatestMini] = useState<any>(null);

  const loadGrid = async () => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const items = await listReleases({
        module_code: MODULE_CODE,
        platform_code: PLATFORM_CODE,
        search,
      });
      if (seq !== reqSeq.current) return;
      const nextRows = items || [];
      setRows(nextRows);
      setSelected((prev) => {
        if (!prev) return null;
        return nextRows.find((x) => x.release_uuid === prev.release_uuid) || null;
      });
    } catch (e: any) {
      if (seq !== reqSeq.current) return;
      toast.error(e?.message || "Failed to load versions.");
      setRows([]);
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  const loadLatest = async () => {
    try {
      const d = await checkVersion({
        module_code: MODULE_CODE,
        platform_code: PLATFORM_CODE,
        current_version: "0.0.0",
      });
      setLatestFull(d?.release?.full_installer || null);
      setLatestMini(d?.release?.patch_asset || null);
    } catch {}
  };

  useEffect(() => {
    loadGrid();
    loadLatest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      loadGrid();
    }, 300);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openDetail = async (row: VmsVersionGridRow) => {
    try {
      setSelected(row);
      const d = await getReleaseDetail(row.release_uuid);
      setDetail(d);
      setDetailOpen(true);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load release detail.");
    }
  };

  const handleDownloadAny = async (row: VmsVersionGridRow) => {
    try {
      const d = await getReleaseDetail(row.release_uuid);
      const asset =
        d.assets?.find((x) => x.asset_role === "full_installer" && x.is_primary) ||
        d.assets?.find((x) => x.asset_role === "full_installer") ||
        d.assets?.[0];

      if (!asset?.asset_uuid) {
        throw new Error("No downloadable asset found.");
      }

      await downloadAsset(asset.asset_uuid, asset.file_name);
      toast.success("Download started.");
    } catch (e: any) {
      toast.error(e?.message || "Download failed.");
    }
  };

  const handleSetLatest = async (row: VmsVersionGridRow) => {
    try {
      await setLatestRelease(row.release_uuid);
      toast.success("Latest version updated.");
      await loadGrid();
      await loadLatest();
    } catch (e: any) {
      toast.error(e?.message || "Failed to set latest.");
    }
  };

  const detailAssets = useMemo(() => detail?.assets || [], [detail]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex flex-row w-full gap-2">
          <div className="flex-1">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search version / title / notes..."
            />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              latestFull?.asset_uuid
                ? downloadAsset(latestFull.asset_uuid, latestFull.file_name)
                : toast.info("Latest full installer not available.")
            }
          >
            Latest Installer
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              latestMini?.asset_uuid
                ? downloadAsset(latestMini.asset_uuid, latestMini.file_name)
                : toast.info("Latest mini installer not available.")
            }
          >
            Latest Mini Installer
          </Button>

          <Button type="button" onClick={() => setCreateOpen(true)}>
            New Release
          </Button>

          <div className="text-[11px] flex items-center text-muted-foreground">
            {loading ? "Loading…" : `${rows.length}`}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <VmsVersionsGrid
          rows={rows}
          selectedRow={selected}
          onSelectRow={setSelected}
          onView={openDetail}
          onDownload={handleDownloadAny}
          onSetLatest={handleSetLatest}
        />
      </div>

      <VmsVersionUploadDrawer
        open={createOpen}
        onOpenChange={setCreateOpen}
        row={null}
        onSaved={async () => {
          await loadGrid();
          await loadLatest();
        }}
      />

      <SmartDrawer
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title={`Version ${detail?.version_code || ""}`}
        subtitle={detail?.release_title || "Release details and downloadable assets."}
        width="900px"
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[12px]">
            <div className="border p-3">
              <div className="text-muted-foreground">Version</div>
              <div className="font-medium">{detail?.version_code || "—"}</div>
            </div>
            <div className="border p-3">
              <div className="text-muted-foreground">Kind</div>
              <div className="font-medium">{detail?.release_kind || "—"}</div>
            </div>
            <div className="border p-3">
              <div className="text-muted-foreground">Latest</div>
              <div className="font-medium">{detail?.is_latest ? "Yes" : "No"}</div>
            </div>
            <div className="border p-3">
              <div className="text-muted-foreground">Mandatory</div>
              <div className="font-medium">{detail?.is_mandatory ? "Yes" : "No"}</div>
            </div>
          </div>

          <div className="border p-3">
            <div className="text-xs font-medium mb-2">Release Notes</div>
            <div className="text-[12px] whitespace-pre-wrap">
              {detail?.release_notes || "—"}
            </div>
          </div>

          <div className="border p-3">
            <div className="text-xs font-medium mb-3">Assets</div>
            <div className="flex flex-col gap-2">
              {detailAssets.length ? (
                detailAssets.map((a) => (
                  <div
                    key={a.asset_uuid}
                    className="border px-3 py-2 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[12px] break-all">{a.file_name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {a.asset_role}
                        {a.from_version_code ? ` | from ${a.from_version_code}` : ""}
                        {a.to_version_code ? ` | to ${a.to_version_code}` : ""}
                        {a.is_primary ? " | primary" : ""}
                        {` | ${fmtBytes(a.file_size_bytes)}`}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => downloadAsset(a.asset_uuid, a.file_name)}
                    >
                      Download
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-[12px] text-muted-foreground">No assets found.</div>
              )}
            </div>
          </div>
        </div>
      </SmartDrawer>
    </div>
  );
}