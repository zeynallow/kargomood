import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { titleCase } from '@/lib/format';
import type { PackageStatus } from '@/types';

const statusStyles: Record<PackageStatus, string> = {
    created: 'bg-muted text-muted-foreground',
    accepted: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    in_warehouse: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    in_transit: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    arrived_at_destination: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    sorting: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    accepted_at_pudo: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    ready_for_pickup: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    out_for_delivery: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    delivered: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    returned: 'bg-destructive/10 text-destructive',
    cancelled: 'bg-destructive/10 text-destructive',
};

export function PackageStatusBadge({ status }: { status: PackageStatus }) {
    return <Badge className={cn('border-transparent', statusStyles[status])}>{titleCase(status)}</Badge>;
}
