// erp-frontend\src\compos\formbuilder\canvas\LayoutBlock.tsx

"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
} from "@dnd-kit/sortable";

import { LayoutBlockSchema } from "../types/form.types";
import { useFormBuilder } from "../store/useFormBuilder";
import SortableField from "./SortableField";
import type { SortableBlockChildProps } from "./SortableBlock";
import { showConfirmToast } from "@/compos/other/ConfirmToast"; // adjust path if needed
import { Trash2 } from "lucide-react";

export default function LayoutBlock({
  block,
  dragProps,
}: {
  block: LayoutBlockSchema;
  dragProps: SortableBlockChildProps;
}) {
  const { updateBlockGrid, removeBlock, selectBlock, selectField } =
    useFormBuilder();

  // DROPPABLE AREA FOR FIELDS INSIDE THIS BLOCK
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `block-droppable-${block.id}`,
    data: {
      type: "block-droppable",
      blockId: block.id,
    },
  });

  const fieldIds = block.fields.map((f) => f.id);

  const handleRootRef = (el: HTMLElement | null) => {
    dragProps.setNodeRef(el);
  };

  return (
    <div
      ref={handleRootRef}
      className={`rounded-md border bg-white shadow-sm ${
        dragProps.isDragging ? "opacity-60" : ""
      }`}
      onClick={() => selectBlock(block.id)}
    >
      {/* TOOLBAR */}
      <div className="flex items-center justify-between px-3 py-2 border-b bg-gray-50">
        {/* Drag handle */}
        <div
          {...dragProps.attributes}
          {...dragProps.listeners}
          className="cursor-grab text-gray-400 select-none mr-2"
        >
          ⠿
        </div>

        {/* Grid buttons */}
        <div className="flex items-center gap-1 text-xs">
          {[1, 2, 3, 4].map((g) => (
            <button
              key={g}
              onClick={(e) => {
                e.stopPropagation();
                updateBlockGrid(block.id, g as 1 | 2 | 3 | 4);
              }}
              className={`px-2 py-1 border rounded ${
                block.grid === g ? "bg-blue-500 text-white" : "bg-white"
              }`}
            >
              {g}x
            </button>
          ))}
        </div>

        {/* Delete block – icon button with confirm toast */}
        <button
          type="button"
          aria-label="Delete layout block"
          className="p-1 rounded hover:bg-red-50 text-red-500"
          onClick={(e) => {
            e.stopPropagation();
            showConfirmToast({
              title: "Delete Layout Block",
              message: "Delete this layout block and all its fields?",
              yesLabel: "Delete",
              noLabel: "Cancel",
              onYes: () => removeBlock(block.id),
            });
          }}
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* FIELDS AREA */}
      <div className="p-3">
        <div
          ref={setDropRef}
          className={`rounded-md border border-dashed ${
            isOver ? "border-blue-400 bg-blue-50/40" : "border-transparent"
          }`}
        >
          <SortableContext items={fieldIds} strategy={rectSortingStrategy}>
            <div
              className="grid gap-3 p-1"
              style={{
                gridTemplateColumns: `repeat(${block.grid}, minmax(0, 1fr))`,
              }}
            >
              {block.fields.map((field, index) => (
                <SortableField
                  key={field.id}
                  field={field}
                  blockId={block.id}
                  index={index}
                  onClick={() => selectField(field.id)}
                />
              ))}
            </div>
          </SortableContext>

          {!block.fields.length && (
            <div className="text-xs text-gray-400 text-center py-4">
              Drag fields from the left into this section
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
