// src/views/org/superadmin/vms/tabs/tabledata/tabledata.types.ts

export type OfflineSchemaRow = {
  schema_name: string;
};

export type OfflineTableRow = {
  table_schema: string;
  table_name: string;
  table_type?: string | null;
};

export type OfflineColumnRow = {
  column_name: string;
  data_type?: string | null;
  ordinal_position?: number | null;
  is_nullable?: string | null;
};

export type OfflineTableRecordsResponse = {
  schema: string;
  table: string;
  columns: OfflineColumnRow[];
  rows: Record<string, any>[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  order: {
    order_by: string;
    order_dir: "asc" | "desc";
  };
};