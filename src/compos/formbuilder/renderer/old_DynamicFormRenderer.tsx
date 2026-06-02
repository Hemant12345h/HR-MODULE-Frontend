// // src/compos/formbuilder/renderer/DynamicFormRenderer.tsx
// "use client";

// import { useMemo, useState } from "react";
// import type { FormSchema, FieldSchema, FormActionSchema } from "../types/form.types";

// import DynamicForm from "@/compos/DynamicForms/DynamicForm";
// import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
// import { Button } from "@/components/ui/button";

// function mapFieldToDynamic(
//   field: FieldSchema,
//   blockGrid: number,
// ): (DynamicField & { defaultValue?: FieldValue }) | null {
//   const col = (() => {
//     if (!blockGrid || blockGrid <= 0) return 12;
//     const span = Math.floor(12 / blockGrid);
//     if (span < 1) return 1;
//     if (span > 12) return 12;
//     return span;
//   })();

//   const base: DynamicField & { defaultValue?: FieldValue } = {
//     name: field.key,
//     label: field.label,
//     type: field.type as any,
//     col,

//     placeholder: (field as any).placeholder,
//     options: (field as any).options,

//     required: !!(field as any).required,
//     help: !!(field as any).help,
//     helpText: (field as any).helpText,
//     helperRight: (field as any).helperRight,

//     readonly: !!(field as any).logic?.readOnly,
//     // @ts-ignore
//     readOnly: !!(field as any).logic?.readOnly,
//     // @ts-ignore
//     disabled: !!(field as any).logic?.readOnly,

//     defaultValue: (field as any).defaultValue as FieldValue,

//     min: (field as any).min,
//     max: (field as any).max,
//     step: (field as any).step,

//     accept: (field as any).accept,
//     gap: (field as any).gap,

//     fromYear: (field as any).fromYear,
//     toYear: (field as any).toYear,

//     height: (field as any).height,
//     noteVariant: (field as any).noteVariant,

//     choices: (field as any).choices,
//     checklistRows: (field as any).checklistRows,
//   };

//   switch (field.type) {
//     case "text":
//     case "email":
//     case "password":
//     case "number":
//     case "textarea":
//       return base;

//     case "select":
//     case "multiselect":
//     case "combo":
//     case "checkbox":
//     case "toggle":
//     case "radio":
//       return base;

//     case "date":
//     case "daterange":
//       return base;

//     case "timepicker":
//       return { ...base, type: "timepicker", gap: (field as any).gap ?? 15 };

//     case "file":
//     case "file-view":
//     case "image":
//     case "avatar":
//     case "color":
//     case "signature":
//       return base;

//     case "header":
//     case "paragraph":
//     case "divider":
//     case "spacer":
//     case "note":
//     case "checklist":
//       return base;

//     default:
//       return null;
//   }
// }


// /* ---------------- MULTIPART HELPERS ---------------- */

// type FileRef = { field: string; index?: number; name: string; size: number; type: string };

// function isFile(v: any): v is File {
//   return typeof File !== "undefined" && v instanceof File;
// }

// function fileMeta(f: File, index?: number) {
//   return {
//     __type: "File",
//     index,
//     name: f.name,
//     size: f.size,
//     type: f.type,
//   };
// }

// /**
//  * Always builds FormData:
//  * - "values" => JSON string (files replaced by metadata so server can persist)
//  * - each file appended under its field key (repeated append supports multi)
//  */
// function buildMultipart(values: Record<string, any>) {
//   const fd = new FormData();
//   const jsonValues: Record<string, any> = {};
//   const fileRefs: FileRef[] = [];

//   for (const [k, v] of Object.entries(values || {})) {
//     // 1) direct File
//     if (isFile(v)) {
//       fd.append(k, v, v.name);
//       jsonValues[k] = fileMeta(v);
//       fileRefs.push({ field: k, name: v.name, size: v.size, type: v.type });
//       continue;
//     }

//     // 2) { file: File, ... } (your ViewFileValue style)
//     if (v && typeof v === "object" && isFile((v as any).file)) {
//       const f: File = (v as any).file;
//       fd.append(k, f, f.name);
//       jsonValues[k] = { ...(v as any), file: fileMeta(f) };
//       fileRefs.push({ field: k, name: f.name, size: f.size, type: f.type });
//       continue;
//     }

//     // 3) arrays (useful for image multi etc.)
//     if (Array.isArray(v)) {
//       const arrJson: any[] = [];
//       v.forEach((it, idx) => {
//         if (isFile(it)) {
//           fd.append(k, it, it.name);
//           arrJson.push(fileMeta(it, idx));
//           fileRefs.push({ field: k, index: idx, name: it.name, size: it.size, type: it.type });
//           return;
//         }
//         if (it && typeof it === "object" && isFile((it as any).file)) {
//           const f: File = (it as any).file;
//           fd.append(k, f, f.name);
//           arrJson.push({ ...(it as any), file: fileMeta(f, idx) });
//           fileRefs.push({ field: k, index: idx, name: f.name, size: f.size, type: f.type });
//           return;
//         }
//         arrJson.push(it);
//       });
//       jsonValues[k] = arrJson;
//       continue;
//     }

//     // 4) primitives / plain objects
//     jsonValues[k] = v;
//   }

//   fd.append("values", JSON.stringify(jsonValues));
//   return { formData: fd, jsonValues, fileRefs, hasFiles: fileRefs.length > 0 };
// }

// /* ---------------- COMPONENT ---------------- */

// export default function DynamicFormRenderer({
//   form,
//   onAction,
// }: {
//   form: FormSchema;
//   onAction?: (
//     key: FormActionSchema["key"],
//     values: Record<string, FieldValue>,
//     form: FormSchema,
//     ctx?: {
//       formData: FormData;
//       jsonValues: Record<string, any>;
//       fileRefs: FileRef[];
//       hasFiles: boolean;
//     },
//   ) => void;
// }) {
//   const [values, setValues] = useState<Record<string, FieldValue>>({});

//   const update = (key: string, val: FieldValue) => {
//     setValues((p) => ({ ...p, [key]: val }));
//   };

//   const actions =
//     ((form as any).actions as FormActionSchema[] | undefined)?.filter((a) => a.enabled) ?? [];

//   // build defaults once per form
//   const defaultMap = useMemo(() => {
//     const out: Record<string, FieldValue> = {};
//     for (const block of form.layout ?? []) {
//       for (const f of block.fields ?? []) {
//         const dv = (f as any).defaultValue as FieldValue;
//         if (dv !== undefined) out[f.key] = dv;
//       }
//     }
//     return out;
//   }, [form]);

//   const handleAction = (key: FormActionSchema["key"]) => {
//     const payload: Record<string, FieldValue> = { ...defaultMap, ...values };

//     // ✅ always create multipart context (even if no files)
//     const mp = buildMultipart(payload as any);

//     if (onAction) return onAction(key, payload, form, mp);

//     // eslint-disable-next-line no-console
//     // eslint-disable-next-line no-console
//   };

//   return (
//     <div className="space-y-6">
//       {form.layout.map((block) => {
//         const dynamicFields: DynamicField[] = block.fields
//           .map((field) => mapFieldToDynamic(field, block.grid))
//           .filter((f): f is DynamicField => f !== null)
//           .map((f: any) => ({
//             ...f,
//             value: values[f.name] ?? f.defaultValue ?? null,
//           }));

//         if (!dynamicFields.length) return null;

//         return (
//           <div key={block.id} className="space-y-3">
//             <DynamicForm layout={12} fields={dynamicFields} onChange={update} />
//           </div>
//         );
//       })}

//       {actions.length > 0 && (
//         <div className="px-3 py-3 flex items-center justify-end gap-2">
//           {actions.map((a) => {
//             if (a.key === "cancel")
//               return (
//                 <Button
//                   key={a.key}
//                   variant="outline"
//                   type="button"
//                   className="h-[28px] bg-orange-500 text-white btn-pressed hover:bg-orange-800"
//                   onClick={() => handleAction(a.key)}
//                 >
//                   {a.label}
//                 </Button>
//               );

//             if (a.key === "delete")
//               return (
//                 <Button
//                   key={a.key}
//                   variant="outline"
//                   type="button"
//                   className="h-[28px] bg-red-500 text-white btn-pressed hover:bg-red-800"
//                   onClick={() => handleAction(a.key)}
//                 >
//                   {a.label}
//                 </Button>
//               );

//             if (a.key === "saveDraft")
//               return (
//                 <Button
//                   key={a.key}
//                   variant="outline"
//                   type="button"
//                   className="h-[28px] bg-blue-500 text-white btn-pressed hover:bg-blue-800"
//                   onClick={() => handleAction(a.key)}
//                 >
//                   {a.label}
//                 </Button>
//               );

//             return (
//               <Button
//                 key={a.key}
//                 type="button"
//                 variant="outline"
//                 className="h-[28px] bg-green-500 text-white btn-pressed hover:bg-green-800"
//                 onClick={() => handleAction(a.key)}
//               >
//                 {a.label}
//               </Button>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }