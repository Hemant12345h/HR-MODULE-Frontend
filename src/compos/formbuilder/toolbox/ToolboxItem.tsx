// src\compos\formbuilder\toolbox\ToolboxItem.tsx

"use client";

import { useDraggable } from "@dnd-kit/core";

export default function ToolboxItem({ item }: any) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: "toolbox-" + item.type,
    data: {
      from: "toolbox",
      fieldType: item.type,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`p-2 border rounded-md bg-white cursor-grab shadow-sm text-sm 
        ${isDragging ? "opacity-50" : "opacity-100"}`}
    >
      {item.label}
    </div>
  );
}
