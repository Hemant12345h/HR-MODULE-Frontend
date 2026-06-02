// DataTablePro/types.ts

export type Align = "left" | "center" | "right";

export interface ColumnDef {
  key: string;             // data key
  label: string;           // header label
  width?: number;          // px → from backend or widthEngine
  minWidth?: number;       // px → default 150
  reorderable?: boolean;   // can drag to reorder?
  resizable?: boolean;     // resize enabled?
  sortable?: boolean;      // sort on click?
  filterable?: boolean;    // show column filter popup?
  align?: Align;           // text alignment
}

export interface RowData {
  id?: string | number;
  btn_mask?: string;
  [key: string]: any; // dynamic fields
}

export type SortDir = "asc" | "desc" | "";

export interface ResizeState {
  resizing: boolean;
  columnKey: string | null;
  startX: number;
  startWidth: number;
}

export interface ReorderState {
  draggingKey: string | null;
  overKey: string | null;
  initialIndex: number;
  currentIndex: number;
}

export interface VirtualRow {
  index: number;
  offset: number;
  size: number;
  row: RowData;
}

export interface DataResponse {
  success: boolean;
  rows: RowData[];
  total: number;
  buttons?: string[];
}


export interface DataTableState {
  columns: ColumnDef[];
  rows: RowData[];
  actions: string[];
  page: number;
  pageSize: number;
  total: number;
  sortCol: string;
  sortDir: SortDir;
  search: string;
  filters: Record<string, string>;
  loading: boolean;
  selectedRowId: string | number | null;
}

