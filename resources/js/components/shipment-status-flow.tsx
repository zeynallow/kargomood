import { CheckIcon } from 'lucide-react';

import { firstMileShipmentStatuses, lastMileShipmentStatuses, shipmentStatusLabel } from '@/lib/statuses';
import { cn } from '@/lib/utils';
import type { BagMileType, ShipmentStatus } from '@/types';

const flow: ShipmentStatus[] = [...firstMileShipmentStatuses, ...lastMileShipmentStatuses];

function Step({ status, current }: { status: ShipmentStatus; current: ShipmentStatus }) {
    const index = flow.indexOf(status);
    const currentIndex = flow.indexOf(current);
    const done = index < currentIndex;
    const active = index === currentIndex;

    return (
        <li className="flex items-center gap-2">
            <span
                className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold',
                    done && 'border-transparent bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                    active && 'border-transparent bg-primary text-primary-foreground',
                    !done && !active && 'text-muted-foreground',
                )}
            >
                {done ? <CheckIcon className="size-3" /> : index + 1}
            </span>
            <span className={cn('text-sm', active ? 'font-semibold' : 'text-muted-foreground')}>{shipmentStatusLabel(status)}</span>
        </li>
    );
}

function Mile({ label, statuses, current, highlight }: { label: string; statuses: ShipmentStatus[]; current: ShipmentStatus; highlight: boolean }) {
    return (
        <div className={cn('flex-1 rounded-lg border p-4', highlight && 'border-primary/40 bg-accent/40')}>
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
            <ol className="flex flex-col gap-2">
                {statuses.map((status) => (
                    <Step key={status} status={status} current={current} />
                ))}
            </ol>
        </div>
    );
}

/**
 * The shipment's five statuses, split into the two halves that own them: the origin
 * warehouse drives the first-mile ones, the destination warehouse the last-mile ones.
 */
export function ShipmentStatusFlow({ current, mile }: { current: ShipmentStatus; mile?: BagMileType }) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row">
            <Mile label="First mile" statuses={firstMileShipmentStatuses} current={current} highlight={mile === 'first_mile'} />
            <Mile label="Last mile" statuses={lastMileShipmentStatuses} current={current} highlight={mile === 'last_mile'} />
        </div>
    );
}
