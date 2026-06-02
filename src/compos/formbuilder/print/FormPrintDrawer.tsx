// src/compos/formbuilder/print/FormPrintDrawer.tsx

"use client";

import React, { type ReactNode } from "react";
import SmartDrawer from "@/compos/other/SmartDrawer";
import PdfViewer from "@/compos/other/PdfViewer";
import type { FormSchema } from "../types/form.types";
import FormPrintDoc from "./FormPrintDoc";

export default function FormPrintDrawer({
  open,
  onOpenChange,
  form,
  values,
  title,
  subtitle,
  headerContent,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: FormSchema | null;
  values?: Record<string, any>;
  title?: string;
  subtitle?: string;
  headerContent?: ReactNode;
}) {
  const finalTitle = title || form?.name || "Form Preview";
  const finalSubtitle = subtitle || "";

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title=""
      subtitle=""
      side="right"
      width={800}
      bodyScroll={false}
    >
      <PdfViewer
        title={finalTitle}
        subtitle={finalSubtitle}
        headerContent={!title && headerContent ? headerContent : undefined}
        onClose={() => onOpenChange(false)}
      >
        {!form ? (
          <div className="p-4 text-xs text-muted-foreground">No form.</div>
        ) : (
          <FormPrintDoc
            form={form}
            values={values || {}}
            title={finalTitle}
            subtitle={finalSubtitle}
            headerContent={!title && headerContent ? headerContent : undefined}
          />
        )}
      </PdfViewer>
    </SmartDrawer>
  );
}