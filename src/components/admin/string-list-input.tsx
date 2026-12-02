import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";

type StringListInputProps = {
    value: string[];
    onChange: (next: string[]) => void;
    /** Used for accessible labels, e.g. "stack item". */
    itemLabel: string;
    addLabel?: string;
    placeholder?: string;
};

/** Editable ordered list of strings: add, remove and reorder. */
export function StringListInput({ value, onChange, itemLabel, addLabel = "Add", placeholder }: StringListInputProps) {
    function update(index: number, next: string) {
        onChange(value.map((item, position) => (position === index ? next : item)));
    }

    function move(index: number, offset: -1 | 1) {
        const target = index + offset;
        if (target < 0 || target >= value.length) return;
        const next = [...value];
        [next[index], next[target]] = [next[target] as string, next[index] as string];
        onChange(next);
    }

    return (
        <div className="space-y-2">
            {value.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                    <Input
                        value={item}
                        placeholder={placeholder}
                        aria-label={`${itemLabel} ${index + 1}`}
                        onChange={(event) => update(index, event.target.value)}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Move ${itemLabel} ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                    >
                        <ArrowUpIcon />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Move ${itemLabel} ${index + 1} down`}
                        disabled={index === value.length - 1}
                        onClick={() => move(index, 1)}
                    >
                        <ArrowDownIcon />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${itemLabel} ${index + 1}`}
                        onClick={() => onChange(value.filter((_, position) => position !== index))}
                    >
                        <Trash2Icon />
                    </Button>
                </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, ""])}>
                <PlusIcon />
                {addLabel}
            </Button>
        </div>
    );
}
