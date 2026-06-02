// src/views/org/superadmin/vms/tabs/tabledata/TableDataTab.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Database, RefreshCcw } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import SearchInput from "@/compos/other/SearchInput";
import SmartSelect from "@/compos/other/SmartSelect";
import {
  listOfflineColumns,
  listOfflineSchemas,
  listOfflineTableRecords,
  listOfflineTables,
} from "./tabledata.api";
import type {
  OfflineColumnRow,
  OfflineSchemaRow,
  OfflineTableRow,
} from "./tabledata.types";

const LIMIT_OPTIONS = [10, 20, 50, 100];

function text(v: any) {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

export default function TableDataTab() {
  const [schemas, setSchemas] = useState<OfflineSchemaRow[]>([]);
  const [schema, setSchema] = useState("public");

  const [tables, setTables] = useState<OfflineTableRow[]>([]);
  const [table, setTable] = useState("");

  const [columns, setColumns] = useState<OfflineColumnRow[]>([]);
  const [rows, setRows] = useState<Record<string, any>[]>([]);

  const [searchTable, setSearchTable] = useState("");
  const [orderBy, setOrderBy] = useState("");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loadingTables, setLoadingTables] = useState(false);
  const [loadingRows, setLoadingRows] = useState(false);

  const schemaOptions = useMemo(
    () =>
      schemas.map((s) => ({
        label: s.schema_name,
        value: s.schema_name,
      })),
    [schemas],
  );

  const columnOptions = useMemo(
    () =>
      columns.map((c) => ({
        label: c.column_name,
        value: c.column_name,
      })),
    [columns],
  );

  const filteredTables = useMemo(() => {
    const q = searchTable.trim().toLowerCase();
    if (!q) return tables;

    return tables.filter((t) =>
      `${t.table_schema}.${t.table_name}`.toLowerCase().includes(q),
    );
  }, [tables, searchTable]);

  const loadSchemas = async () => {
    try {
      const r = await listOfflineSchemas();
      setSchemas(r || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load schemas.");
    }
  };

  const loadTables = async (schemaName = schema) => {
    try {
      setLoadingTables(true);
      const r = await listOfflineTables(schemaName);
      setTables(r || []);
      setTable("");
      setColumns([]);
      setRows([]);
      setTotal(0);
      setPage(1);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load tables.");
    } finally {
      setLoadingTables(false);
    }
  };

  const loadColumns = async (tableName: string) => {
    if (!tableName) return;

    try {
      const r = await listOfflineColumns({ schema, table: tableName });
      const cols = r?.columns || [];
      setColumns(cols);
      setOrderBy(cols[0]?.column_name || "");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load table columns.");
      setColumns([]);
      setOrderBy("");
    }
  };

  const loadRows = async (targetPage = page) => {
    if (!schema || !table) return;

    try {
      setLoadingRows(true);

      const r = await listOfflineTableRecords({
        schema,
        table,
        page: targetPage,
        limit,
        order_by: orderBy,
        order_dir: orderDir,
      });

      setRows(r.rows || []);
      setColumns(r.columns || []);
      setTotal(r.pagination?.total || 0);
      setTotalPages(r.pagination?.total_pages || 1);
      setPage(r.pagination?.page || targetPage);

      if (!orderBy && r.columns?.[0]?.column_name) {
        setOrderBy(r.columns[0].column_name);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to load records.");
      setRows([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoadingRows(false);
    }
  };

  useEffect(() => {
    loadSchemas();
  }, []);

  useEffect(() => {
    loadTables(schema);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema]);

  useEffect(() => {
    if (!table) return;
    loadColumns(table);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  useEffect(() => {
    if (!table || !orderBy) return;
    const t = window.setTimeout(() => loadRows(1), 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, orderBy, orderDir, limit]);

  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="w-[280px] shrink-0 border-r flex flex-col min-h-0">
        <div className="border-b p-2 flex flex-col gap-2">
          <div className="text-xs font-semibold flex items-center gap-2">
            <Database className="h-4 w-4" />
            Offline DB Tables
          </div>

          <div className="h-[30px]">
            <SmartSelect
              type="single"
              value={schema}
              options={schemaOptions}
              onChange={(v) => setSchema(String(v || "public"))}
              placeholder="Schema"
              border
            />
          </div>

          <SearchInput
            value={searchTable}
            onChange={setSearchTable}
            placeholder="Search table..."
          />
        </div>

        <div className="flex-1 min-h-0 overflow-auto">
          {loadingTables ? (
            <div className="p-3 text-xs text-muted-foreground">
              Loading tables…
            </div>
          ) : null}

          {!loadingTables && filteredTables.length === 0 ? (
            <div className="p-3 text-xs text-muted-foreground">
              No tables found.
            </div>
          ) : null}

          {filteredTables.map((t) => {
            const active = t.table_name === table;

            return (
              <button
                key={`${t.table_schema}.${t.table_name}`}
                type="button"
                onClick={() => {
                  setTable(t.table_name);
                  setPage(1);
                }}
                className={[
                  "w-full text-left px-3 py-2 border-b text-xs hover:bg-[hsl(var(--accent))]/30",
                  active ? "bg-[hsl(var(--accent))]/50 font-semibold" : "",
                ].join(" ")}
              >
                <div className="truncate">{t.table_name}</div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {t.table_type || "TABLE"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="border-b px-3 py-2 flex items-center gap-2">
          <div className="text-xs font-semibold min-w-[220px] truncate">
            {table ? `${schema}.${table}` : "Select a table"}
          </div>

          <div className="h-[28px] w-[200px]">
            <SmartSelect
              type="single"
              value={orderBy}
              options={columnOptions}
              onChange={(v) => {
                setOrderBy(String(v || ""));
                setPage(1);
              }}
              placeholder="Order by"
              border
              disabled={!table || !columns.length}
            />
          </div>

          <select
            value={orderDir}
            onChange={(e) => {
              setOrderDir(e.target.value as "asc" | "desc");
              setPage(1);
            }}
            className="h-[28px] border bg-transparent px-2 text-xs"
            disabled={!table}
          >
            <option value="asc">ASC</option>
            <option value="desc">DESC</option>
          </select>

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="h-[28px] border bg-transparent px-2 text-xs"
            disabled={!table}
          >
            {LIMIT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs"
            disabled={!table || loadingRows}
            onClick={() => loadRows(page)}
          >
            <RefreshCcw className="h-3.5 w-3.5 mr-1" />
            Refresh
          </Button>

          <div className="ml-auto text-[11px] text-muted-foreground">
            {loadingRows ? "Loading…" : `${total} rows`}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-auto">
          {!table ? (
            <div className="p-4 text-xs text-muted-foreground">
              Select a table from left panel.
            </div>
          ) : null}

          {table && !loadingRows && rows.length === 0 ? (
            <div className="p-4 text-xs text-muted-foreground">
              No records found.
            </div>
          ) : null}

          {table && rows.length > 0 ? (
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-[hsl(var(--card))]">
                <tr className="border-b">
                  {columns.map((c) => (
                    <th
                      key={c.column_name}
                      className="text-left p-2 min-w-[160px] whitespace-nowrap"
                    >
                      <div>{c.column_name}</div>
                      <div className="text-[10px] text-muted-foreground font-normal">
                        {c.data_type || ""}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rows.map((r, idx) => (
                  <tr
                    key={idx}
                    className="border-b hover:bg-[hsl(var(--accent))]/20"
                  >
                    {columns.map((c) => (
                      <td
                        key={c.column_name}
                        className="p-2 align-top max-w-[360px]"
                      >
                        <div className="truncate" title={text(r[c.column_name])}>
                          {text(r[c.column_name])}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>

        <div className="border-t px-3 py-2 flex items-center justify-between">
          <div className="text-[11px] text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-[28px] rounded-none text-xs"
              disabled={!table || loadingRows || page <= 1}
              onClick={() => {
                const p = Math.max(1, page - 1);
                setPage(p);
                loadRows(p);
              }}
            >
              Prev
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-[28px] rounded-none text-xs"
              disabled={!table || loadingRows || page >= totalPages}
              onClick={() => {
                const p = Math.min(totalPages, page + 1);
                setPage(p);
                loadRows(p);
              }}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}