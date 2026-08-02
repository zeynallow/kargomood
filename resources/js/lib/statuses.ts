import type { PackageStatus, ShipmentStatus } from '@/types';

const packageStatusLabels: Record<PackageStatus, string> = {
    created: 'Created',
    accepted: 'Accepted at Warehouse',
    in_bag: 'In Bag',
    in_shipment: 'In Shipment',
    on_fly: 'On Fly',
    import_customs_clearance: 'Import Customs Clearance',
    import_customs_released: 'Import Customs Released',
    accepted_at_central_warehouse: 'Accepted at Central Warehouse',
    sorting: 'Sorting',
    in_transit: 'In Transit',
    received_at_pudo: 'Received at Pudo',
    ready_for_pickup: 'Ready for Pickup',
    delivered: 'Delivered',
    returned: 'Returned',
    cancelled: 'Cancelled',
};

const shipmentStatusLabels: Record<ShipmentStatus, string> = {
    awaiting_shipment: 'Awaiting Shipment',
    on_fly: 'On Fly',
    import_customs_clearance: 'Import Customs Clearance',
    import_customs_released: 'Import Customs Released',
    accepted_at_central_warehouse: 'Accepted at Central Warehouse',
};

export const firstMileShipmentStatuses: ShipmentStatus[] = ['awaiting_shipment', 'on_fly'];

export const lastMileShipmentStatuses: ShipmentStatus[] = [
    'import_customs_clearance',
    'import_customs_released',
    'accepted_at_central_warehouse',
];

export function packageStatusLabel(status: PackageStatus): string {
    return packageStatusLabels[status] ?? status;
}

export function shipmentStatusLabel(status: ShipmentStatus): string {
    return shipmentStatusLabels[status] ?? status;
}
