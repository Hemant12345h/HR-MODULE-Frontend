// peoplehr/employees/assets/itaccessmanagement/forms/ITAccessInventoryForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import SmartSelect from "@/compos/other/SmartSelect";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { FileText } from "lucide-react";

export const itAccessInventoryFormMeta = {
  title: "Inventory Item",
  subtitle: "Create / edit inventory item with vendor and invoice attachment.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // new | edit | clone
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `inv_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function InvoicePreview({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No invoice selected.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? <iframe src={u} className="w-full h-[80vh] border rounded-none" /> : <img src={u} className="max-w-full border rounded-none" />;
}

export default function ITAccessInventoryForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<any>({
    itemCode: "",
    itemName: "",
    category: "HARDWARE",
    type: "LAPTOP",
    tagOrUser: "",
    serialNo: "",
    location: "",
    validTo: "",
    vendor: "",
    invoiceNo: "",
    invoiceDate: "",
    invoiceUrl: "",
  });

  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [invoicePreviewUrl, setInvoicePreviewUrl] = useState<string>("");

  const [openInvoice, setOpenInvoice] = useState(false);

  useEffect(() => {
    if (!onTitleChange) return;
    if (action === "new") onTitleChange("New Inventory Item", "Add item and attach invoice/bill.");
    else if (action === "clone") onTitleChange("Clone Inventory Item", "Copy item and adjust details.");
    else onTitleChange(itAccessInventoryFormMeta.title, itAccessInventoryFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = String((row as any)?.itemCode || "");
    setForm({
      itemCode:
        action === "new"
          ? `IT-${String(Math.floor(Math.random() * 90000) + 10000)}`
          : action === "clone" && baseCode
          ? `${baseCode}-COPY`
          : baseCode,
      itemName: String((row as any)?.itemName || ""),
      category: String((row as any)?.category || "HARDWARE"),
      type: String((row as any)?.type || "LAPTOP"),
      tagOrUser: String((row as any)?.tagOrUser || ""),
      serialNo: String((row as any)?.serialNo || ""),
      location: String((row as any)?.location || ""),
      validTo: String((row as any)?.validTo || ""),
      vendor: String((row as any)?.vendor || ""),
      invoiceNo: String((row as any)?.invoiceNo || ""),
      invoiceDate: String((row as any)?.invoiceDate || ""),
      invoiceUrl: String((row as any)?.invoiceUrl || ""),
    });
  }, [row, action]);

  // preview url for local file
  useEffect(() => {
    if (!invoiceFile) return;
    const url = URL.createObjectURL(invoiceFile);
    setInvoicePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [invoiceFile]);

  const vendorOptions = useMemo(
    () => [
      { label: "Techno Supplies", value: "Techno Supplies" },
      { label: "Mobile Mart", value: "Mobile Mart" },
      { label: "Laptop World", value: "Laptop World" },
      { label: "Network Hub", value: "Network Hub" },
    ],
    []
  );

  const submit = () => {
    const code = String(form.itemCode || "").trim();
    const name = String(form.itemName || "").trim();

    if (!code || !name) return toast.error("Item Code and Item Name are required.");
    if (!String(form.vendor || "").trim()) return toast.error("Vendor is required.");
    if (!String(form.invoiceNo || "").trim()) return toast.error("Invoice No is required.");
    if (!invoiceFile && !String(form.invoiceUrl || "").trim()) return toast.error("Invoice/Bill upload is required.");

    const payload = {
      ...form,
      invoiceFileName: invoiceFile?.name || "",
      // invoiceUrl should be set after upload; for now keep preview if local
      invoicePreview: invoicePreviewUrl || form.invoiceUrl,
      _id: uid(),
    };

    toast.success(action === "edit" ? "Inventory updated." : "Inventory saved.");
  };

  const invUrlToShow = invoicePreviewUrl || String(form.invoiceUrl || "");

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-4">
          {/* Header row */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Item Code (Auto)</div>
              <input
                value={form.itemCode}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              />
            </div>

            <div className="col-span-12 md:col-span-6">
              <div className="text-[12px] text-muted-foreground mb-1">Item Name</div>
              <input
                value={form.itemName}
                onChange={(e) => setForm((p: any) => ({ ...p, itemName: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Laptop - Dell Latitude"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Valid To (Expiry)</div>
              <input
                value={form.validTo}
                onChange={(e) => setForm((p: any) => ({ ...p, validTo: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="YYYY-MM-DD"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Category</div>
              <select
                value={form.category}
                onChange={(e) => setForm((p: any) => ({ ...p, category: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              >
                <option value="HARDWARE">HARDWARE</option>
                <option value="SOFTWARE">SOFTWARE</option>
                <option value="NETWORK">NETWORK</option>
              </select>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Type</div>
              <input
                value={form.type}
                onChange={(e) => setForm((p: any) => ({ ...p, type: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="LAPTOP / EMAIL / VPN"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Tag / User</div>
              <input
                value={form.tagOrUser}
                onChange={(e) => setForm((p: any) => ({ ...p, tagOrUser: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="TAG-LTP-0021 / email@company.com"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Serial No</div>
              <input
                value={form.serialNo}
                onChange={(e) => setForm((p: any) => ({ ...p, serialNo: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="SN-XXXX"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Location</div>
              <input
                value={form.location}
                onChange={(e) => setForm((p: any) => ({ ...p, location: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Ahmedabad / Mundra"
              />
            </div>
          </div>

          {/* Vendor (searchable dropdown) */}
          <div className="border-t pt-4">
            <div className="text-[13px] font-semibold mb-2">Vendor & Invoice</div>

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Vendor (Searchable)</div>
                <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                  <SmartSelect
                    type="combo"
                    value={form.vendor}
                    options={vendorOptions}
                    placeholder="Select / type vendor..."
                    onAdd={(label) => setForm((p: any) => ({ ...p, vendor: label }))}
                    onChange={(v) => setForm((p: any) => ({ ...p, vendor: String(v || "") }))}
                  />
                </div>
              </div>

              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Invoice No</div>
                <input
                  value={form.invoiceNo}
                  onChange={(e) => setForm((p: any) => ({ ...p, invoiceNo: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                  placeholder="INV-2025-331"
                />
              </div>

              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Invoice Date</div>
                <input
                  value={form.invoiceDate}
                  onChange={(e) => setForm((p: any) => ({ ...p, invoiceDate: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                  placeholder="YYYY-MM-DD"
                />
              </div>

              <div className="col-span-12 md:col-span-8">
                <div className="text-[12px] text-muted-foreground mb-1">Invoice / Bill Upload (PDF/Image)</div>
                <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))] flex items-center justify-between gap-2">
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="text-[12px]"
                    onChange={(e) => setInvoiceFile(e.target.files?.[0] || null)}
                  />
                  <div className="text-[12px] text-muted-foreground truncate">
                    {invoiceFile?.name || (form.invoiceUrl ? String(form.invoiceUrl) : "No file")}
                  </div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-4 flex items-end justify-end gap-2">
                <Button
                  variant="outline"
                  className="rounded-none h-9 text-[12px]"
                  onClick={() => setOpenInvoice(true)}
                  type="button"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Invoice
                </Button>
              </div>
            </div>
          </div>

          {/* footer */}
          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submit}>
              Save
            </Button>
          </div>
        </div>
      </div>

      {/* invoice drawer */}
      <SmartDrawer
        open={openInvoice}
        onOpenChange={setOpenInvoice}
        title="Invoice / Bill"
        subtitle={form.invoiceNo ? `Invoice: ${form.invoiceNo}` : "Preview"}
        width={980}
      >
        <InvoicePreview url={invUrlToShow} />
      </SmartDrawer>
    </div>
  );
}

(ITAccessInventoryForm as any).formMeta = itAccessInventoryFormMeta;
