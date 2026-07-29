<?php

namespace App\Enums;

enum TariffCalculationType: string
{
    case Fixed = 'fixed';
    case Range = 'range';
}
