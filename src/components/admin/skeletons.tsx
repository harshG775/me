import { Skeleton } from "#/components/ui/skeleton";

function HeaderSkeleton() {
    return (
        <div className="flex items-center justify-between">
            <div className="space-y-2">
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-9 w-32" />
        </div>
    );
}

/** Shown while a list page (projects, experience, skills) is loading. */
export function TableSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading" className="space-y-6">
            <HeaderSkeleton />
            <div className="divide-y rounded-lg border">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="flex items-center gap-4 p-4">
                        <Skeleton className="size-6" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/3" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                        <Skeleton className="h-8 w-16" />
                    </div>
                ))}
            </div>
        </div>
    );
}

/** Shown while an edit page or a long form (profile, links) is loading. */
export function FormSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading" className="max-w-2xl space-y-6">
            <Skeleton className="h-7 w-40" />
            {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-9 w-full" />
                </div>
            ))}
            <Skeleton className="h-9 w-28" />
        </div>
    );
}

/** Shown while the dashboard counts are loading. */
export function CardsSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading" className="space-y-6">
            <Skeleton className="h-7 w-40" />
            <div className="grid gap-4 sm:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                    <Skeleton key={index} className="h-24" />
                ))}
            </div>
        </div>
    );
}
