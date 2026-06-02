// 

"use client";

import { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export type SortableBlockChildProps = {
  setNodeRef: (node: HTMLElement | null) => void;
  transform: any;
  transition: string | undefined;
  isDragging: boolean;
  attributes: any;
  listeners: any;
};

export default function SortableBlock({
  id,
  children,
}: {
  id: string;
  children: (props: SortableBlockChildProps) => ReactNode;
}) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: {
      type: "block",
      blockId: id,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children({ setNodeRef, attributes, listeners, transform, transition, isDragging })}
    </div>
  );
}
