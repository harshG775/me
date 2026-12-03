import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

/** Runs a mutation, refreshes the route data, and reports the outcome with a toast. Resolves to whether it worked. */
export function useAdminAction() {
    const router = useRouter();

    return async function run(action: () => Promise<unknown>, success?: string) {
        try {
            await action();
            await router.invalidate();
            if (success) toast.success(success);
            return true;
        } catch {
            toast.error("Something went wrong. Try again.");
            return false;
        }
    };
}
