// src/compos/DynamicContentSwitcher.tsx
"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import DataTable from "@/compos/DataTablePro/DataTable";
import { RowData } from "@/compos/DataTablePro/types";

export interface DynamicContentSwitcherProps {
  activeForm: React.FC<any> | null;
  formData?: any;
  onClose: () => void;

  tableApi: string;
  bootstrapApi: string;
  tableData: any;
  storageKey?: string;

  onRowAction: (action: string, row: RowData) => void;
  onTitleChange: (title: string, subtitle: string) => void;

  highlightId?: string | number | null;   // ✅ NEW
}

export default function DynamicContentSwitcher({
  activeForm,
  formData,
  onClose,
  tableApi,
  bootstrapApi,
  tableData,
  storageKey,
  onRowAction,
  onTitleChange,
  highlightId,
}: DynamicContentSwitcherProps) {
  useEffect(() => {
    if (activeForm && (activeForm as any).formMeta) {
      const { title, subtitle } = (activeForm as any).formMeta;
      onTitleChange(title, subtitle ?? "");
    }
  }, [activeForm, formData, onTitleChange]);

  return (
    <AnimatePresence mode="wait">
      {activeForm ? (
        <motion.div
          key={formData?.timestamp || "form"}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full h-full overflow-auto"
        >
          {React.createElement(activeForm, {
            ...formData,
            onClose,
          })}
        </motion.div>
      ) : (
        <motion.div
          key="datatable"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full h-full"
        >
          {bootstrapApi && (
            <DataTable
              api={tableApi}
              bootstrapApi={bootstrapApi}
              tabledata={tableData}
              storageKey={storageKey}
              onRowAction={onRowAction}
              highlightId={highlightId ?? null}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
