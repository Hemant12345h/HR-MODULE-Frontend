// DataTablePro/hooks/useDataTable.ts
"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { http } from "@/api/http";
import { toast } from "react-toastify";

import { ColumnDef, RowData, DataTableState, SortDir } from "../types";
import { normalizeColumnWidths } from "../utils/widthEngine";

interface UseDataTableConfig {
  api: string;
  bootstrapApi: string;
  tabledata?: Record<string, any>;
  highlightId?: string | number | null;
  pageSizeDefault?: number;
  storageKey?: string; // optional override
}

const makeStorageKey = (key: string) => `dt:${key}`;

export function useDataTable({
  api,
  bootstrapApi,
  tabledata = {},
  highlightId,
  pageSizeDefault = 10,
  storageKey,
}: UseDataTableConfig) {
  const tableKey = storageKey || api;

  // ---------- load stored paging/sort/search once ----------
  const stored = useMemo(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.sessionStorage.getItem(makeStorageKey(tableKey));
      if (!raw) return null;
      return JSON.parse(raw) as {
        page?: number;
        pageSize?: number;
        search?: string;
        sortCol?: string;
        sortDir?: SortDir;
      };
    } catch {
      return null;
    }
  }, [tableKey]);

  // ---------- state (initialised from storage) ----------
  const [columns, setColumns] = useState<ColumnDef[]>([]);
  const [rows, setRows] = useState<RowData[]>([]);
  const [actions, setActions] = useState<string[]>([]);
  const [total, setTotal] = useState(0);

  const [page, setPage] = useState<number>(() => stored?.page ?? 1);
  const [pageSize, setPageSize] = useState<number>(
    () => stored?.pageSize ?? pageSizeDefault
  );

  const [search, setSearch] = useState<string>(() => stored?.search ?? "");
  const [filters, setFilters] = useState<Record<string, string>>({});

  const [sortCol, setSortCol] = useState<string>(() => stored?.sortCol ?? "");
  const [sortDir, setSortDir] = useState<SortDir>(() => stored?.sortDir ?? "");

  const [loading, setLoading] = useState(false);
  const [selectedRowId, setSelectedRowId] =
    useState<string | number | null>(null);

  // ---------- external highlight ----------
  useEffect(() => {
    if (highlightId != null) setSelectedRowId(highlightId);
  }, [highlightId]);

  // ---------- persist core table state ----------
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(
        makeStorageKey(tableKey),
        JSON.stringify({
          page,
          pageSize,
          search,
          sortCol,
          sortDir,
        })
      );
    } catch {
      // ignore
    }
  }, [tableKey, page, pageSize, search, sortCol, sortDir]);

  // ---------- loader ----------
  const loadList = useCallback(
    async (
      pg: number,
      ps: number,
      s: string,
      f: Record<string, string>,
      sort: string,
      order: SortDir
    ) => {
      try {
        setLoading(true);

        const res = await http.get(api, {
          params: {
            page: pg,
            pageSize: ps,
            search: s,
            sort,
            order,
            filters: JSON.stringify(f),
            tabledata: JSON.stringify(tabledata),
          },
        });

        if (!res.data.success) {
          toast.error(res.data.message || "List load failed");
          return;
        }

        setRows(res.data.rows || []);
        setTotal(res.data.total || 0);
        setActions(res.data.buttons || []);
      } catch (err) {
        toast.error("Failed to load list");
      } finally {
        setLoading(false);
      }
    },
    [api, tabledata]
  );

  // ---------- bootstrap (columns + initial list with RESTORED page) ----------
  const bootstrap = useCallback(async () => {
    try {
      setLoading(true);

      const bootRes = await http.get(bootstrapApi);
      if (!bootRes.data.success) {
        toast.error(bootRes.data.message || "Bootstrap failed");
        return;
      }

      const cols: ColumnDef[] = normalizeColumnWidths(
        bootRes.data.columns || []
      );
      setColumns(cols);

      // use current state: page, pageSize, search, sort
      await loadList(page, pageSize, search, filters, sortCol, sortDir);
    } catch (err) {
      toast.error("Bootstrap failed");
    } finally {
      setLoading(false);
    }
  }, [
    bootstrapApi,
    loadList,
    page,
    pageSize,
    search,
    filters,
    sortCol,
    sortDir,
  ]);

  const didBootstrapRef = useRef(false);
  useEffect(() => {
    if (didBootstrapRef.current) return;
    didBootstrapRef.current = true;
    bootstrap();
  }, [bootstrap]);

  // ---------- handlers ----------
  const toggleSort = (colKey: string) => {
    if (sortCol !== colKey) {
      setSortCol(colKey);
      setSortDir("asc");
      loadList(1, pageSize, search, filters, colKey, "asc");
      setPage(1);
      return;
    }

    const next: SortDir =
      sortDir === "asc" ? "desc" : sortDir === "desc" ? "" : "asc";

    setSortDir(next);
    loadList(1, pageSize, search, filters, colKey, next);
    setPage(1);
  };

  const applySearch = (text: string) => {
    setSearch(text);
    setPage(1);
    loadList(1, pageSize, text, filters, sortCol, sortDir);
  };

  const applyColumnFilter = (colKey: string, value: string) => {
    const newFilters = { ...filters, [colKey]: value };
    setFilters(newFilters);
    setPage(1);
    loadList(1, pageSize, search, newFilters, sortCol, sortDir);
  };

  const clearColumnFilter = (colKey: string) => {
    const newFilters = { ...filters };
    delete newFilters[colKey];
    setFilters(newFilters);
    setPage(1);
    loadList(1, pageSize, search, newFilters, sortCol, sortDir);
  };

  const changePage = (pg: number) => {
    setPage(pg);
    loadList(pg, pageSize, search, filters, sortCol, sortDir);
  };

  const changePageSize = (ps: number) => {
    setPage(1);
    setPageSize(ps);
    loadList(1, ps, search, filters, sortCol, sortDir);
  };

  const state: DataTableState = {
    columns,
    rows,
    actions,
    total,
    page,
    pageSize,
    search,
    filters,
    sortCol,
    sortDir,
    loading,
    selectedRowId,
  };

  return {
    state,
    setColumns,
    setSelectedRowId,
    toggleSort,
    applySearch,
    applyColumnFilter,
    clearColumnFilter,
    changePage,
    changePageSize,
    reload: loadList,
  };
}
