<?php

namespace App\Enums;

enum PackageStatus: string
{
    case Created = 'created';
    case Accepted = 'accepted';
    case InBag = 'in_bag';
    case InShipment = 'in_shipment';
    case OnFly = 'on_fly';
    case ImportCustomsClearance = 'import_customs_clearance';
    case ImportCustomsReleased = 'import_customs_released';
    case AcceptedAtCentralWarehouse = 'accepted_at_central_warehouse';
    case Sorting = 'sorting';
    case InTransit = 'in_transit';
    case ReceivedAtPudo = 'received_at_pudo';
    case ReadyForPickup = 'ready_for_pickup';
    case Delivered = 'delivered';
    case Returned = 'returned';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Created => 'Created',
            self::Accepted => 'Accepted at Warehouse',
            self::InBag => 'In Bag',
            self::InShipment => 'In Shipment',
            self::OnFly => 'On Fly',
            self::ImportCustomsClearance => 'Import Customs Clearance',
            self::ImportCustomsReleased => 'Import Customs Released',
            self::AcceptedAtCentralWarehouse => 'Accepted at Central Warehouse',
            self::Sorting => 'Sorting',
            self::InTransit => 'In Transit',
            self::ReceivedAtPudo => 'Received at Pudo',
            self::ReadyForPickup => 'Ready for Pickup',
            self::Delivered => 'Delivered',
            self::Returned => 'Returned',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * The statuses this one may move to. The happy path is a single straight line; the
     * extra entries are the exits (cancel/return) and the home-delivery shortcut.
     *
     * @return list<self>
     */
    public function allowedNext(): array
    {
        return match ($this) {
            self::Created => [self::Accepted, self::Cancelled],
            self::Accepted => [self::InBag, self::Cancelled],
            self::InBag => [self::InShipment, self::Cancelled],
            self::InShipment => [self::OnFly],
            self::OnFly => [self::ImportCustomsClearance],
            self::ImportCustomsClearance => [self::ImportCustomsReleased, self::Returned],
            self::ImportCustomsReleased => [self::AcceptedAtCentralWarehouse],
            self::AcceptedAtCentralWarehouse => [self::Sorting],
            self::Sorting => [self::InTransit],
            self::InTransit => [self::ReceivedAtPudo, self::Delivered, self::Returned],
            self::ReceivedAtPudo => [self::ReadyForPickup, self::Returned],
            self::ReadyForPickup => [self::Delivered, self::Returned],
            self::Delivered, self::Returned, self::Cancelled => [],
        };
    }

    public function canTransitionTo(self $status): bool
    {
        return in_array($status, $this->allowedNext(), true);
    }

    public function isFinal(): bool
    {
        return $this->allowedNext() === [];
    }

    /**
     * The statuses a package may be sitting on to legally reach the given one — the flow
     * read backwards. Used to filter a bulk transition down to the packages it applies to.
     *
     * @return list<self>
     */
    public static function transitionableTo(self $status): array
    {
        return array_values(array_filter(self::cases(), fn (self $from) => $from->canTransitionTo($status)));
    }
}
