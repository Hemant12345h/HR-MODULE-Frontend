// erp-frontend\src\compos\formbuilder\builder\BuilderPage.tsx

"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  DragOverlay,
} from "@dnd-kit/core";
import { snapCenterToCursor } from "@dnd-kit/modifiers";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import FieldToolbox from "../toolbox/FieldToolbox";
import Canvas from "../canvas/Canvas";
import { FieldInspector } from "../inspector/FieldInspector";
import { useFormBuilder } from "../store/useFormBuilder";
import type { FieldType } from "../types/form.types";

type ActiveDrag =
  | null
  | { kind: "toolbox"; fieldType: FieldType }
  | { kind: "field"; fieldId: string; fromBlockId: string }
  | { kind: "block"; blockId: string };

export default function BuilderPage() {
  // ====== STORE SELECTORS ======
  const form = useFormBuilder((s) => s.form);
  const addField = useFormBuilder((s) => s.addField);
  const reorderBlocks = useFormBuilder((s) => s.reorderBlocks);
  const reorderFields = useFormBuilder((s) => s.reorderFields);
  const moveFieldToBlock = useFormBuilder((s) => s.moveFieldToBlock);
  const selectedFieldId = useFormBuilder((s) => s.selectedFieldId);
  const selectedBlockId = useFormBuilder((s) => s.selectedBlockId);

  const blockIds = useMemo(() => form.layout.map((b) => b.id), [form.layout]);

  // ✅ overlay state for ALL drags (toolbox + fields + blocks)
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  // helpers to render ghost labels
  const getFieldById = (id: string) => {
    for (const b of form.layout) {
      const f = b.fields.find((x) => x.id === id);
      if (f) return { field: f, blockId: b.id };
    }
    return null;
  };

  const getBlockById = (id: string) => form.layout.find((b) => b.id === id) || null;

  const clearDragState = () => setActiveDrag(null);

  const handleDragStart = (event: DragStartEvent) => {
    const data: any = event.active.data.current || {};

    // TOOLBOX
    if (data.from === "toolbox") {
      const fieldType = (data.type ?? data.fieldType) as FieldType | undefined;
      if (fieldType) setActiveDrag({ kind: "toolbox", fieldType });
      return;
    }

    // FIELD
    if (data.type === "field") {
      setActiveDrag({
        kind: "field",
        fieldId: String(event.active.id),
        fromBlockId: String(data.blockId),
      });
      return;
    }

    // BLOCK
    if (data.type === "block") {
      setActiveDrag({ kind: "block", blockId: String(event.active.id) });
      return;
    }
  };

  const handleDragOver = (_event: DragOverEvent) => {
    // no change needed for ghost; your move logic stays in dragEnd
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      clearDragState();
      return;
    }

    const activeData: any = active.data.current || {};
    const overData: any = over.data.current || {};
    const overId = String(over.id);

    // =====================================================
    // TOOLBOX → BLOCK / FIELD  (ADD NEW FIELD)
    // =====================================================
    if (activeData.from === "toolbox") {
      const fieldType = (activeData.type ?? activeData.fieldType) as
        | FieldType
        | undefined;

      if (!fieldType) {
        clearDragState();
        return;
      }

      if (overData.type === "field" && overData.blockId) {
        addField(String(overData.blockId), fieldType);
        clearDragState();
        return;
      }

      if (overData.type === "block" || overData.type === "block-droppable") {
        const targetBlockId = String(overData.blockId ?? overId);
        addField(targetBlockId, fieldType);
        clearDragState();
        return;
      }

      const fallbackBlock = form.layout.find((b) => b.id === overId);
      if (fallbackBlock) addField(fallbackBlock.id, fieldType);

      clearDragState();
      return;
    }

    // =====================================================
    // BLOCK → BLOCK  (REORDER BLOCKS)
    // =====================================================
    if (activeData.type === "block" && overData.type === "block") {
      const oldIdx = blockIds.indexOf(String(active.id));
      const newIdx = blockIds.indexOf(String(over.id));

      if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
        reorderBlocks(oldIdx, newIdx);
      }
      clearDragState();
      return;
    }

    // =====================================================
    // FIELD → FIELD  (REORDER INSIDE SAME BLOCK)
    // =====================================================
    if (activeData.type === "field" && overData.type === "field") {
      if (String(activeData.blockId) === String(overData.blockId)) {
        reorderFields(String(activeData.blockId), activeData.index, overData.index);
        clearDragState();
        return;
      }
    }

    // =====================================================
    // FIELD → BLOCK  (MOVE FIELD TO OTHER BLOCK)
    // =====================================================
    if (
      activeData.type === "field" &&
      (overData.type === "block" || overData.type === "block-droppable")
    ) {
      const toBlockId = String(overData.blockId ?? overId);
      moveFieldToBlock(String(activeData.blockId), toBlockId, String(active.id));
      clearDragState();
      return;
    }

    clearDragState();
  };

  // ✅ Ghost content
  const overlayNode = useMemo(() => {
    if (!activeDrag) return null;

    if (activeDrag.kind === "toolbox") {
      return (
        <div className="px-3 py-2 border bg-white shadow-lg text-sm">
          {activeDrag.fieldType.toUpperCase()}
        </div>
      );
    }

    if (activeDrag.kind === "field") {
      const found = getFieldById(activeDrag.fieldId);
      const label = found?.field?.label ?? "Field";
      return (
        <div className="px-3 py-2 border bg-white shadow-lg text-sm max-w-[260px] truncate">
          {label}
        </div>
      );
    }

    if (activeDrag.kind === "block") {
      const b = getBlockById(activeDrag.blockId);
      return (
        <div className="px-3 py-2 border bg-white shadow-lg text-sm">
          Layout Block {b ? `(Grid ${b.grid}x)` : ""}
        </div>
      );
    }

    return null;
  }, [activeDrag, form.layout]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={clearDragState}
    >
      <div className="w-full h-full grid grid-cols-[250px_1fr_300px] bg-gray-50">
        <div className="border-r bg-white p-3 overflow-auto">
          <FieldToolbox />
        </div>

        <div className="p-4 overflow-auto">
          <SortableContext items={blockIds} strategy={verticalListSortingStrategy}>
            <Canvas />
          </SortableContext>
        </div>

        <div className="border-l bg-white p-4 overflow-auto">
          {selectedFieldId ? (
            <FieldInspector />
          ) : selectedBlockId ? (
            <div className="text-gray-500">Layout Block Selected</div>
          ) : (
            <div className="text-gray-400 text-center mt-10">
              Select a field or layout block
            </div>
          )}
        </div>
      </div>

      {/* ✅ Ghost for toolbox + fields + blocks */}
      <DragOverlay dropAnimation={null} modifiers={[snapCenterToCursor]}>
        {overlayNode}
      </DragOverlay>
    </DndContext>
  );
}
