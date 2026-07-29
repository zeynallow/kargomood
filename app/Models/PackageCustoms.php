<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'package_id',
    'tracking_number',
    'reg_number',
    'awb_number',
    'goods',
    'carrier_declared_at',
    'user_declared_at',
    'boxed_at',
    'depeshed_at',
    'user_deleted_at',
])]
class PackageCustoms extends Model
{
    protected function casts(): array
    {
        return [
            'carrier_declared_at' => 'datetime',
            'user_declared_at' => 'datetime',
            'boxed_at' => 'datetime',
            'depeshed_at' => 'datetime',
            'user_deleted_at' => 'datetime',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }
}
