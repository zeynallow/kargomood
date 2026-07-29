<?php

namespace App\Enums;

enum ShipmentStatus: string
{
    case Preparing = 'preparing';
    case OnFly = 'on_fly';
    case Arrived = 'arrived';
}
