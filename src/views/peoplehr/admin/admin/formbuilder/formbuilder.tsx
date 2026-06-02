// // erp-frontend\src\views\peoplehr\admin\admin\formbuilder\formbuilder.tsx

// "use client";

// import { useMemo, useState } from "react";
// import { cn } from "@/lib/utils";
// import BuilderPage from "@/compos/formbuilder/builder/BuilderPage";
// import RightForm from "@/compos/other/RightForm";
// import DynamicFormRenderer from "@/compos/formbuilder/renderer/DynamicFormRenderer";
// import { useFormBuilder } from "@/compos/formbuilder/store/useFormBuilder";
// import { Button } from "@/components/ui/button";
// import { FileText } from "lucide-react";
// import type { FieldValue } from "@/compos/DynamicForms/inputs/types";

// const pageTitle = "Form Builder";
// type ActionKey = "cancel" | "delete" | "saveDraft" | "save";

// export default function FormBuilder() {
//   const form = useFormBuilder((s) => s.form);

//   const [previewOpen, setPreviewOpen] = useState(false);

//   // ✅ local meta for now (we’ll move into store next)
//   const [title, setTitle] = useState(() => (form as any)?.title ?? form?.name ?? "");
//   const [subtitle, setSubtitle] = useState(() => (form as any)?.subtitle ?? "");

//   // ✅ show last preview action + JSON under the preview (unchanged behavior)
//   const [lastAction, setLastAction] = useState<ActionKey | null>(null);
//   const [lastValues, setLastValues] = useState<Record<string, FieldValue> | null>(null);

//   const prettyJson = useMemo(() => {
//     if (!lastValues) return "";
//     try {
//       const replacer = (_k: string, v: any) => {
//         if (v instanceof File) return { __type: "File", name: v.name, size: v.size, type: v.type };
//         if (v?.file instanceof File) {
//           return {
//             ...v,
//             file: { __type: "File", name: v.file.name, size: v.file.size, type: v.file.type },
//           };
//         }
//         return v;
//       };
//       return JSON.stringify(lastValues, replacer, 2);
//     } catch {
//       return String(lastValues);
//     }
//   }, [lastValues]);

//   // ✅ preview action handler (from DynamicFormRenderer)
//   const handlePreviewAction = (key: ActionKey, values: Record<string, FieldValue>) => {
//     if (key === "cancel") {
//       setPreviewOpen(false);
//       return;
//     }
//     setLastAction(key);
//     setLastValues(values);
//     // eslint-disable-next-line no-console
//     console.log("PREVIEW ACTION:", key, values);
//   };

//   // ✅ schema-save buttons (for saving builder schema to DB)
//   const handleSchemaAction = async (key: ActionKey) => {
//     const schemaToSave = {
//       ...form,
//       title,
//       subtitle,
//     };

//     if (key === "cancel") {
//       // builder cancel (no save)
//       // You can replace this with navigation/close logic if needed.
//       // eslint-disable-next-line no-console
//       console.log("SCHEMA ACTION: cancel");
//       return;
//     }

//     if (key === "delete") {
//       const ok = window.confirm("Delete this form schema?");
//       if (!ok) return;
//       // TODO: call delete API here (needs DB id)
//       // eslint-disable-next-line no-console
//       console.log("SCHEMA ACTION: delete", schemaToSave);
//       return;
//     }

//     if (key === "saveDraft") {
//       // TODO: call save-draft API here
//       // eslint-disable-next-line no-console
//       console.log("SCHEMA ACTION: saveDraft", schemaToSave);
//       return;
//     }

//     // save (final)
//     // TODO: call save/publish API here
//     // eslint-disable-next-line no-console
//     console.log("FIELDS", form.layout.flatMap(b => b.fields));

//     console.log("SCHEMA ACTION: save", schemaToSave);
//   };

//   return (
//     <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none">
//       {/* ✅ FIXED TOP BAR (40px) */}
//       <div className="h-[40px] border-b bg-[hsl(var(--background))] px-3 md:px-5 flex items-center gap-2">
//         <div className="text-sm font-semibold whitespace-nowrap">{pageTitle}</div>

//         <div className="flex-1 flex items-center gap-2 min-w-0">
//           <input
//             className="h-[28px] border px-2 text-xs bg-background w-[220px]"
//             placeholder="Form Title"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />
//           <input
//             className="h-[28px] border px-2 text-xs bg-background w-[320px] max-w-[50vw]"
//             placeholder="Form Sub-title"
//             value={subtitle}
//             onChange={(e) => setSubtitle(e.target.value)}
//           />
//         </div>

//         <div className="flex items-center gap-2">
//           <Button
//             type="button"
//             variant="outline"
//             className="h-[28px] px-3 text-xs bg-orange-500 text-white btn-pressed hover:bg-orange-800"
//             onClick={() => handleSchemaAction("cancel")}
//           >
//             Cancel
//           </Button>

//           <Button
//             type="button"
//             variant="outline"
//             className="h-[28px] px-3 text-xs bg-red-500 text-white btn-pressed hover:bg-red-800"
//             onClick={() => handleSchemaAction("delete")}
//           >
//             Delete
//           </Button>

//           <Button
//             type="button"
//             variant="outline"
//             className="h-[28px] px-3 text-xs bg-blue-500 text-white btn-pressed hover:bg-blue-800"
//             onClick={() => handleSchemaAction("saveDraft")}
//           >
//             Save Draft
//           </Button>

//           <Button
//             type="button"
//             variant="outline"
//             className="h-[28px] px-3 text-xs bg-green-500 text-white btn-pressed hover:bg-green-800"
//             onClick={() => handleSchemaAction("save")}
//           >
//             Save
//           </Button>

//           <Button
//             type="button"
//             variant="outline"
//             className="h-[28px] px-3 text-xs"
//             onClick={() => setPreviewOpen(true)}
//           >
//             <FileText className="w-4 h-4 mr-2" />
//             Preview
//           </Button>
//         </div>
//       </div>

//       {/* BUILDER */}
//       <div className="flex-1 overflow-hidden">
//         <BuilderPage />
//       </div>

//       {/* PREVIEW */}
//       <RightForm isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Form Preview">
//         <div className={cn("p-3 space-y-3")}>
//           <DynamicFormRenderer
//             form={form}
//             onAction={(key, values) => handlePreviewAction(key as ActionKey, values)}
//           />

//           {/* JSON output after buttons */}
//           {lastAction && (
//             <div className="border bg-[hsl(var(--background))]">
//               <div className="px-3 py-2 border-b text-xs flex items-center justify-between">
//                 <div className="font-medium">Last Action: {lastAction}</div>
//                 <button
//                   type="button"
//                   className="text-xs text-muted-foreground hover:underline"
//                   onClick={() => {
//                     setLastAction(null);
//                     setLastValues(null);
//                   }}
//                 >
//                   Clear
//                 </button>
//               </div>

//               <pre className="p-3 text-[11px] overflow-auto whitespace-pre-wrap break-words">
//                 {prettyJson || "No values"}
//               </pre>
//             </div>
//           )}
//         </div>
//       </RightForm>
//     </div>
//   );
// }
