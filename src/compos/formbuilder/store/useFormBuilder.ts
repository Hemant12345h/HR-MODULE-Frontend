// erp-frontend\src\compos\formbuilder\store\useFormBuilder.ts

"use client";

import { create } from "zustand";
import { nanoid } from "nanoid";
import type {
  FieldSchema,
  FieldType,
  FormSchema,
  FormActionSchema,
} from "../types/form.types";

function makeId() {
  return nanoid(8);
}

import {
  buildDefaultChecklistChoices,
  buildDefaultChecklistRows,
} from "../checklist/checklist.utils";

/* ---------------------------------------
   AUTO LABEL COUNTERS
---------------------------------------- */
const labelCounters: Record<string, number> = {};

function nextLabel(rawType: string | undefined) {
  const key = rawType && rawType.length ? rawType : "field";

  if (!labelCounters[key]) labelCounters[key] = 1;
  else labelCounters[key] += 1;

  const spaced = key.replace(/([A-Z])/g, " $1").trim();
  const pretty = spaced.charAt(0).toUpperCase() + spaced.slice(1);

  return `${pretty} ${labelCounters[key]}`;
}

const DEFAULT_ACTIONS: FormActionSchema[] = [
  { key: "cancel", label: "Cancel", enabled: true },
  { key: "delete", label: "Delete", enabled: true },
  { key: "saveDraft", label: "Save Draft", enabled: true },
  { key: "save", label: "Save", enabled: true },
];

/* ---------------------------------------
   STORE TYPES
---------------------------------------- */
type BuilderStore = {
  form: FormSchema;

  selectedFieldId: string | null;
  selectedBlockId: string | null;

  // ✅ form meta
  setTitle: (title: string) => void;
  setSubtitle: (subtitle: string) => void;

  addBlock: () => void;
  removeBlock: (blockId: string) => void;
  updateBlockGrid: (blockId: string, grid: 1 | 2 | 3 | 4) => void;

  addField: (blockId: string, type: FieldType) => void;
  updateField: (fieldId: string, data: Partial<FieldSchema>) => void;
  removeField: (fieldId: string) => void;

  reorderBlocks: (oldIndex: number, newIndex: number) => void;
  reorderFields: (blockId: string, oldIndex: number, newIndex: number) => void;
  moveFieldToBlock: (
    fromBlock: string,
    toBlock: string,
    fieldId: string,
  ) => void;

  // ✅ keep this ONLY to avoid TS errors if old code still calls it
  toggleAction: (key: FormActionSchema["key"], enabled: boolean) => void;

  selectField: (id: string | null) => void;
  selectBlock: (id: string | null) => void;
};

export const useFormBuilder = create<BuilderStore>((set) => ({
  form: {
    id: makeId(),
    name: "Untitled Form",

    // ✅ requires FormSchema to have these
    title: "Untitled Form",
    subtitle: "",

    layout: [],
    actions: DEFAULT_ACTIONS,
  },

  selectedFieldId: null,
  selectedBlockId: null,

  /* ============================================================
     FORM META
  ============================================================ */
  setTitle: (title) =>
    set((state) => ({
      form: {
        ...state.form,
        title,
        // keep name in sync if you want
        name: title || state.form.name,
      },
    })),

  setSubtitle: (subtitle) =>
    set((state) => ({
      form: { ...state.form, subtitle },
    })),

  /* ============================================================
     ACTIONS (kept for backward compatibility)
  ============================================================ */
  toggleAction: (key, enabled) =>
    set((state) => ({
      form: {
        ...state.form,
        actions: (state.form.actions ?? []).map((a) =>
          a.key === key ? { ...a, enabled } : a,
        ),
      },
    })),

  /* ============================================================
     BLOCK OPERATIONS
  ============================================================ */
  addBlock: () =>
    set((state) => ({
      form: {
        ...state.form,
        layout: [
          ...state.form.layout,
          {
            id: makeId(),
            grid: 2,
            sortOrder: state.form.layout.length,
            fields: [],
          },
        ],
      },
    })),

  removeBlock: (blockId) =>
    set((state) => {
      const filtered = state.form.layout
        .filter((b) => b.id !== blockId)
        .map((b, i) => ({ ...b, sortOrder: i }));

      return {
        form: { ...state.form, layout: filtered },
        selectedBlockId: null,
      };
    }),

  updateBlockGrid: (blockId, grid) =>
    set((state) => ({
      form: {
        ...state.form,
        layout: state.form.layout.map((b) =>
          b.id === blockId ? { ...b, grid } : b,
        ),
      },
    })),

  /* ============================================================
     FIELD OPERATIONS
  ============================================================ */
  addField: (blockId, type) =>
    set((state) => ({
      form: {
        ...state.form,
        layout: state.form.layout.map((block) => {
          if (block.id !== blockId) return block;

          const safeType = (type || "text") as FieldType;

          let extra: Partial<FieldSchema> = {};

          if (safeType === "checklist") {
            extra = {
              label: "Checklist Description",
              choices: buildDefaultChecklistChoices(),
              checklistRows: buildDefaultChecklistRows(),
            };
          }

          if (safeType === "note") {
            extra = {
              noteVariant: "info",
            };
          }

          if (safeType === "image") {
            extra = {
              max: 1,
            };
          }

          const newField: FieldSchema = {
            id: makeId(),
            key: `${safeType}_${makeId()}`,
            type: safeType,
            label: extra.label ?? nextLabel(safeType),
            required: false,
            sortOrder: block.fields.length,
            options: [],
            ...extra,
          };

          return {
            ...block,
            fields: [...block.fields, newField],
          };
        }),
      },
    })),

  updateField: (fieldId, data) =>
    set((state) => ({
      form: {
        ...state.form,
        layout: state.form.layout.map((block) => ({
          ...block,
          fields: block.fields.map((f) =>
            f.id === fieldId ? { ...f, ...data } : f,
          ),
        })),
      },
    })),

  removeField: (fieldId) =>
    set((state) => ({
      form: {
        ...state.form,
        layout: state.form.layout.map((block) => {
          const remaining = block.fields.filter((f) => f.id !== fieldId);
          return {
            ...block,
            fields: remaining.map((f, i) => ({ ...f, sortOrder: i })),
          };
        }),
      },
      selectedFieldId: null,
    })),

  /* ============================================================
     REORDER OPERATIONS
  ============================================================ */
  reorderBlocks: (oldIndex, newIndex) =>
    set((state) => {
      const arr = [...state.form.layout];
      const [moved] = arr.splice(oldIndex, 1);
      arr.splice(newIndex, 0, moved);

      return {
        form: {
          ...state.form,
          layout: arr.map((b, i) => ({ ...b, sortOrder: i })),
        },
      };
    }),

  reorderFields: (blockId, oldIndex, newIndex) =>
    set((state) => {
      const updated = state.form.layout.map((block) => {
        if (block.id !== blockId) return block;

        const fields = [...block.fields];
        const [moved] = fields.splice(oldIndex, 1);
        fields.splice(newIndex, 0, moved);

        return {
          ...block,
          fields: fields.map((f, i) => ({ ...f, sortOrder: i })),
        };
      });

      return { form: { ...state.form, layout: updated } };
    }),

  moveFieldToBlock: (fromBlock, toBlock, fieldId) =>
    set((state) => {
      let moving: FieldSchema | null = null;

      const layoutAfterRemove = state.form.layout.map((block) => {
        if (block.id === fromBlock) {
          const remaining = block.fields.filter((f) => {
            if (f.id === fieldId) {
              moving = f;
              return false;
            }
            return true;
          });

          return {
            ...block,
            fields: remaining.map((f, i) => ({ ...f, sortOrder: i })),
          };
        }
        return block;
      });

      if (!moving) return { form: state.form };

      const finalLayout = layoutAfterRemove.map((block) => {
        if (block.id === toBlock) {
          const newFields = [
            ...block.fields,
            { ...moving!, sortOrder: block.fields.length },
          ];
          return { ...block, fields: newFields };
        }
        return block;
      });

      return { form: { ...state.form, layout: finalLayout } };
    }),

  /* ============================================================
     SELECTION
  ============================================================ */
  selectField: (id) => set({ selectedFieldId: id, selectedBlockId: null }),
  selectBlock: (id) => set({ selectedBlockId: id, selectedFieldId: null }),
}));
