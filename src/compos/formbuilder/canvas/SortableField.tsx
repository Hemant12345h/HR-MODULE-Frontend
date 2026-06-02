// src\compos\formbuilder\canvas\SortableField.tsx

"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2, GripVertical } from "lucide-react";
import { useFormBuilder } from "../store/useFormBuilder";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import type { FieldSchema } from "../types/form.types";
import { ChecklistBuilderPreview } from "../checklist";

export default function SortableField({
  field,
  blockId,
  index,
  onClick,
}: {
  field: FieldSchema;
  blockId: string;
  index: number;
  onClick?: () => void;
}) {
  const removeField = useFormBuilder((s) => s.removeField);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: field.id,
    data: {
      type: "field",
      blockId,
      index,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.25 : 1,
  };

  const isChecklist = field.type === "checklist";

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="relative group border bg-white shadow-sm px-2 py-2 select-none"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div
          {...attributes}
          {...listeners}
          className="inline-flex items-center gap-1 text-gray-400 cursor-grab"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical size={16} />
          <span className="text-[11px] uppercase">{field.type}</span>
        </div>

        <button
          type="button"
          aria-label="Delete field"
          className="p-1 text-red-500 hover:bg-red-50 opacity-60 group-hover:opacity-100"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            showConfirmToast({
              title: "Delete Field",
              message: `Delete "${field.label}"?`,
              yesLabel: "Delete",
              noLabel: "Cancel",
              onYes: () => removeField(field.id),
            });
          }}
        >
          <Trash2 size={16} />
        </button>
      </div>

      {isChecklist ? (
        <ChecklistBuilderPreview field={field as any} />
      ) : (
        <>
          <div className="mt-1 text-sm font-medium text-gray-800 truncate">
            {field.label}
          </div>

          {!!field.required && (
            <div className="text-[11px] text-red-500 mt-0.5">Required</div>
          )}
        </>
      )}
    </div>
  );
}