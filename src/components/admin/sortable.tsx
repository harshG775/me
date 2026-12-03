import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { TableCell, TableRow } from "#/components/ui/table";
import { cn } from "cn";

type SortableListProps = {
    /** Stable id of every item, in display order. */
    ids: string[];
    /** Called once when an item is dropped in a new place. */
    onReorder: (from: number, to: number) => void;
    children: ReactNode;
};

/**
 * Vertical drag-and-drop container. Dragging works with a mouse or touch from the grip handle, and with the
 * keyboard: focus a handle, press Space, move with the arrow keys, press Space again to drop.
 */
export function SortableList({ ids, onReorder, children }: SortableListProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    function handleDragEnd({ active, over }: DragEndEvent) {
        if (!over || active.id === over.id) return;
        onReorder(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
        >
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                {children}
            </SortableContext>
        </DndContext>
    );
}

export function useSortableItem(id: string) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

    const style: CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        position: isDragging ? "relative" : undefined,
        zIndex: isDragging ? 10 : undefined,
    };

    return { setNodeRef, style, isDragging, handleProps: { ...attributes, ...listeners } };
}

type DragHandleProps = {
    label: string;
    handleProps: ReturnType<typeof useSortableItem>["handleProps"];
};

export function DragHandle({ label, handleProps }: DragHandleProps) {
    return (
        <button
            type="button"
            aria-label={`Reorder ${label}`}
            className="inline-flex size-8 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
            {...handleProps}
        >
            <GripVerticalIcon className="size-4" />
        </button>
    );
}

/** A table row that can be dragged by its handle cell; pass the remaining cells as children. */
export function SortableTableRow({ id, label, children }: { id: string; label: string; children: ReactNode }) {
    const { setNodeRef, style, isDragging, handleProps } = useSortableItem(id);

    return (
        <TableRow ref={setNodeRef} style={style} className={cn(isDragging && "bg-muted shadow-md")}>
            <TableCell className="w-10">
                <DragHandle label={label} handleProps={handleProps} />
            </TableCell>
            {children}
        </TableRow>
    );
}
