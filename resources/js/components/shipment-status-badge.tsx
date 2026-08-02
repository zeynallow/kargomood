import { Badge } from '@/components/ui/badge';
import { shipmentStatusLabel } from '@/lib/statuses';
import { cn } from '@/lib/utils';
import type { ShipmentStatus } from '@/types';

const statusStyles: Record<ShipmentStatus, string> = {
    awaiting_shipment: 'bg-muted text-muted-foreground',
    on_fly: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    import_customs_clearance: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    import_customs_released: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    accepted_at_central_warehouse: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
};

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
    return <Badge className={cn('border-transparent', statusStyles[status])}>{shipmentStatusLabel(status)}</Badge>;
}
