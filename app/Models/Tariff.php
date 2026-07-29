<?php

namespace App\Models;

use App\Enums\DeliveryType;
use App\Enums\TariffCalculationType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'type',
    'delivery_type',
    'origin_warehouse_id',
    'destination_warehouse_id',
    'calculation_type',
    'from_kg',
    'to_kg',
    'price',
])]
class Tariff extends Model
{
    protected function casts(): array
    {
        return [
            'type' => 'array',
            'delivery_type' => DeliveryType::class,
            'calculation_type' => TariffCalculationType::class,
            'from_kg' => 'decimal:2',
            'to_kg' => 'decimal:2',
            'price' => 'decimal:2',
        ];
    }

    public function originWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'origin_warehouse_id');
    }

    public function destinationWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'destination_warehouse_id');
    }
}
