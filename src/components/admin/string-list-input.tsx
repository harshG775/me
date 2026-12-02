import { arrayMove } from "@dnd-kit/sortable";
import { PlusIcon, Trash2Icon } from "lucide-react";

import { DragHandle, SortableList, useSortableItem } from "#/components/admin/sortable";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";
import { cn } from "cn";

type StringListInputProps = {
    value: string[];
    onChange: (next: string[]) => void;
    /** Used for accessible labels, e.g. "stack item". */
    itemLabel: string;
    addLabel?: string;
    placeholder?: string;
    /** Use a textarea per row, for longer text such as paragraphs. */
    multiline?: boolean;
};

/** Editable ordered list of strings: add and remove rows, and drag the handle to reorder. */
export function StringListInput({
    value,
    onChange,
    itemLabel,
    addLabel = "Add",
    placeholder,
    multiline,
}: StringListInputProps) {
    return (
        <div className="space-y-2">
            <SortableList
                ids={value.map((_, index) => String(index))}
                onReorder={(from, to) => onChange(arrayMove(value, from, to))}
            >
                {value.map((item, index) => (
                    <StringListRow
                        key={index}
                        id={String(index)}
                        label={`${itemLabel} ${index + 1}`}
                        onRemove={() => onChange(value.filter((_, position) => position !== index))}
                    >
                        {multiline ? (
                            <Textarea
                                rows={4}
                                value={item}
                                placeholder={placeholder}
                                aria-label={`${itemLabel} ${index + 1}`}
                                onChange={(event) =>
                                    onChange(
                                        value.map((existing, position) =>
                                            position === index ? event.target.value : existing,
                                        ),
                                    )
                                }
                            />
                        ) : (
                            <Input
                                value={item}
                                placeholder={placeholder}
                                aria-label={`${itemLabel} ${index + 1}`}
                                onChange={(event) =>
                                    onChange(
                                        value.map((existing, position) =>
                                            position === index ? event.target.value : existing,
                                        ),
                                    )
                                }
                            />
                        )}
                    </StringListRow>
                ))}
            </SortableList>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, ""])}>
                <PlusIcon />
                {addLabel}
            </Button>
        </div>
    );
}

function StringListRow({
    id,
    label,
    onRemove,
    children,
}: {
    id: string;
    label: string;
    onRemove: () => void;
    children: React.ReactNode;
}) {
    const { setNodeRef, style, isDragging, handleProps } = useSortableItem(id);

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn("flex items-start gap-2 rounded-md bg-background", isDragging && "shadow-md")}
        >
            <DragHandle label={label} handleProps={handleProps} />
            <div className="min-w-0 flex-1">{children}</div>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${label}`} onClick={onRemove}>
                <Trash2Icon />
            </Button>
        </div>
    );
}
