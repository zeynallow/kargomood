<?php

namespace App\Models;

use App\Enums\PackageStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['package_id', 'status', 'staff_id', 'warehouse_id', 'pudo_id'])]
class PackageStatusHistory extends Model
{
    protected function casts(): array
    {
        return [
            'status' => PackageStatus::class,
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function pudo(): BelongsTo
    {
        return $this->belongsTo(Pudo::class);
    }
}
