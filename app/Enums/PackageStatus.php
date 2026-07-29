<?php

namespace App\Enums;

enum PackageStatus: string
{
    case Created = 'created';
    case Accepted = 'accepted';
    case InWarehouse = 'in_warehouse';
    case InTransit = 'in_transit';
    case ArrivedAtDestination = 'arrived_at_destination';
    case Sorting = 'sorting';
    case AcceptedAtPudo = 'accepted_at_pudo';
    case ReadyForPickup = 'ready_for_pickup';
    case OutForDelivery = 'out_for_delivery';
    case Delivered = 'delivered';
    case Returned = 'returned';
    case Cancelled = 'cancelled';
}
