<?php

namespace App\Models;

use App\Enums\PackageType;
use App\Enums\ShipmentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['tracking_number', 'type', 'origin_warehouse_id', 'destination_warehouse_id', 'awb_number', 'status', 'staff_id'])]
class Shipment extends Model
{
    protected function casts(): array
    {
        return [
            'type' => PackageType::class,
            'status' => ShipmentStatus::class,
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

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function bags(): HasMany
    {
        return $this->hasMany(Bag::class);
    }

    /**
     * @param  array{origin_warehouse_id?: int|string, destination_warehouse_id?: int|string, status?: string, type?: string, search?: string}  $filters
     */
    #[Scope]
    protected function filterBy(Builder $query, array $filters): void
    {
        $query
            ->when($filters['origin_warehouse_id'] ?? null, fn (Builder $query, $id) => $query->where('origin_warehouse_id', $id))
            ->when($filters['destination_warehouse_id'] ?? null, fn (Builder $query, $id) => $query->where('destination_warehouse_id', $id))
            ->when($filters['status'] ?? null, fn (Builder $query, $status) => $query->where('status', $status))
            ->when($filters['type'] ?? null, fn (Builder $query, $type) => $query->where('type', $type))
            ->when($filters['search'] ?? null, function (Builder $query, $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('tracking_number', 'like', "%{$search}%")
                        ->orWhere('awb_number', 'like', "%{$search}%");
                });
            });
    }
}
