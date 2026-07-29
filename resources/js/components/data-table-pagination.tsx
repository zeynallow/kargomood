import { Link } from '@inertiajs/react';

import { buttonVariants } from '@/components/ui/button';
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination';
import { cn } from '@/lib/utils';
import type { PaginatedResponse } from '@/types';

export function DataTablePagination<T>({ meta }: { meta: PaginatedResponse<T> }) {
    if (meta.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
                Showing {meta.from ?? 0}–{meta.to ?? 0} of {meta.total}
            </p>
            <Pagination className="mx-0 w-auto justify-end">
                <PaginationContent>
                    {meta.links.map((link, index) =>
                        link.url ? (
                            <PaginationItem key={index}>
                                <Link
                                    href={link.url}
                                    preserveScroll
                                    preserveState
                                    className={cn(buttonVariants({ variant: link.active ? 'outline' : 'ghost', size: 'icon' }))}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            </PaginationItem>
                        ) : (
                            <PaginationItem key={index}>
                                <span
                                    className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'pointer-events-none opacity-50')}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            </PaginationItem>
                        ),
                    )}
                </PaginationContent>
            </Pagination>
        </div>
    );
}
