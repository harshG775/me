import { PencilIcon, Trash2Icon } from "lucide-react";
import type { ReactElement } from "react";

import { ConfirmDialog } from "#/components/admin/confirm-dialog";
import { Button } from "#/components/ui/button";

type RowActionsProps = {
    /** Names the row for screen readers and the confirmation dialog. */
    label: string;
    /** A router `Link` pointing at the edit page. */
    edit: ReactElement;
    onDelete: () => unknown;
    deleteDescription: string;
};

export function RowActions({ label, edit, onDelete, deleteDescription }: RowActionsProps) {
    return (
        <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon-sm" aria-label={`Edit ${label}`} nativeButton={false} render={edit}>
                <PencilIcon />
            </Button>
            <ConfirmDialog
                trigger={
                    <Button variant="ghost" size="icon-sm" aria-label={`Delete ${label}`}>
                        <Trash2Icon />
                    </Button>
                }
                title={`Delete "${label}"?`}
                description={deleteDescription}
                onConfirm={onDelete}
            />
        </div>
    );
}
