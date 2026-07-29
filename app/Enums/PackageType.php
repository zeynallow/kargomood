<?php

namespace App\Enums;

enum PackageType: string
{
    case GeneralGoods = 'general_goods';
    case Liquid = 'liquid';
    case Fragile = 'fragile';
    case Battery = 'battery';
    case DangerousGoods = 'dangerous_goods';
    case Documents = 'documents';
}
