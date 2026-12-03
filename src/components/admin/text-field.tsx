import { FormField } from "#/components/admin/form-field";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";

/** The slice of a TanStack Form string field that `TextField` needs. */
type StringFieldApi = {
    name: string;
    state: { value: string; meta: { errors: ReadonlyArray<unknown> } };
    handleBlur: () => void;
    handleChange: (value: string) => void;
};

type TextFieldProps = {
    field: StringFieldApi;
    label: string;
    hint?: string;
    placeholder?: string;
    type?: "text" | "email" | "url";
    /** Renders a textarea with this many rows instead of a single-line input. */
    rows?: number;
};

export function TextField({ field, label, hint, placeholder, type = "text", rows }: TextFieldProps) {
    const error = (field.state.meta.errors[0] as { message?: string } | undefined)?.message;

    return (
        <FormField label={label} htmlFor={field.name} hint={hint} error={error}>
            {rows ? (
                <Textarea
                    id={field.name}
                    rows={rows}
                    placeholder={placeholder}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                />
            ) : (
                <Input
                    id={field.name}
                    type={type}
                    placeholder={placeholder}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                />
            )}
        </FormField>
    );
}
