import { arrayMove } from "@dnd-kit/sortable";
import { PlusIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";

import { DragHandle, SortableList, useSortableItem } from "#/components/admin/sortable";
import { Button } from "#/components/ui/button";
import { cn } from "cn";

type ListEditorProps<T> = {
    value: T[];
    onChange: (next: T[]) => void;
    createItem: () => T;
    /** Renders the fields of one row; call `update` with the changed properties. */
    renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
    itemLabel: string;
    addLabel: string;
};

/** Editable ordered list of objects: add and remove rows, and drag the handle to reorder. */
export function ListEditor<T>({ value, onChange, createItem, renderItem, itemLabel, addLabel }: ListEditorProps<T>) {
    return (
        <div className="space-y-3">
            <SortableList
                ids={value.map((_, index) => String(index))}
                onReorder={(from, to) => onChange(arrayMove(value, from, to))}
            >
                {value.map((item, index) => (
                    <ListEditorRow
                        key={index}
                        id={String(index)}
                        label={`${itemLabel} ${index + 1}`}
                        onRemove={() => onChange(value.filter((_, position) => position !== index))}
                    >
                        {renderItem(
                            item,
                            (patch) =>
                                onChange(
                                    value.map((existing, position) =>
                                        position === index ? { ...existing, ...patch } : existing,
                                    ),
                                ),
                            index,
                        )}
                    </ListEditorRow>
                ))}
            </SortableList>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, createItem()])}>
                <PlusIcon />
                {addLabel}
            </Button>
        </div>
    );
}

function ListEditorRow({
    id,
    label,
    onRemove,
    children,
}: {
    id: string;
    label: string;
    onRemove: () => void;
    children: ReactNode;
}) {
    const { setNodeRef, style, isDragging, handleProps } = useSortableItem(id);

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn("flex items-start gap-2 rounded-lg border bg-background p-3", isDragging && "shadow-md")}
        >
            <DragHandle label={label} handleProps={handleProps} />
            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">{children}</div>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${label}`} onClick={onRemove}>
                <Trash2Icon />
            </Button>
        </div>
    );
}
