<?php

namespace App\Enums;

enum ShipmentStatus: string
{
    case AwaitingShipment = 'awaiting_shipment';
    case OnFly = 'on_fly';
    case ImportCustomsClearance = 'import_customs_clearance';
    case ImportCustomsReleased = 'import_customs_released';
    case AcceptedAtCentralWarehouse = 'accepted_at_central_warehouse';

    public function label(): string
    {
        return match ($this) {
            self::AwaitingShipment => 'Awaiting Shipment',
            self::OnFly => 'On Fly',
            self::ImportCustomsClearance => 'Import Customs Clearance',
            self::ImportCustomsReleased => 'Import Customs Released',
            self::AcceptedAtCentralWarehouse => 'Accepted at Central Warehouse',
        };
    }

    /**
     * Which end of the journey owns this status. First-mile statuses are driven from the
     * origin warehouse, last-mile statuses from the destination warehouse.
     */
    public function mile(): BagMileType
    {
        return match ($this) {
            self::AwaitingShipment, self::OnFly => BagMileType::FirstMile,
            default => BagMileType::LastMile,
        };
    }

    /**
     * @return list<self>
     */
    public function allowedNext(): array
    {
        return match ($this) {
            self::AwaitingShipment => [self::OnFly],
            self::OnFly => [self::ImportCustomsClearance],
            self::ImportCustomsClearance => [self::ImportCustomsReleased],
            self::ImportCustomsReleased => [self::AcceptedAtCentralWarehouse],
            self::AcceptedAtCentralWarehouse => [],
        };
    }

    public function canTransitionTo(self $status): bool
    {
        return in_array($status, $this->allowedNext(), true);
    }

    /**
     * The status every package inside the shipment takes on when the shipment reaches this one.
     */
    public function packageStatus(): PackageStatus
    {
        return match ($this) {
            self::AwaitingShipment => PackageStatus::InShipment,
            self::OnFly => PackageStatus::OnFly,
            self::ImportCustomsClearance => PackageStatus::ImportCustomsClearance,
            self::ImportCustomsReleased => PackageStatus::ImportCustomsReleased,
            self::AcceptedAtCentralWarehouse => PackageStatus::AcceptedAtCentralWarehouse,
        };
    }

    /**
     * @return list<self>
     */
    public static function forMile(BagMileType $mile): array
    {
        return array_values(array_filter(self::cases(), fn (self $status) => $status->mile() === $mile));
    }
}
