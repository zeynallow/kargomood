<?php

namespace App\Models;

use App\Enums\BagMileType;
use App\Enums\PackageType;
use App\Enums\ShipmentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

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
     * Every package inside the shipment's bags. Shipment bags are always first-mile,
     * so the packages hang off fm_bag_id.
     */
    public function packages(): HasManyThrough
    {
        return $this->hasManyThrough(Package::class, Bag::class, 'shipment_id', 'fm_bag_id');
    }

    /**
     * The warehouse that owns the given status: the origin for first-mile statuses,
     * the destination for last-mile ones.
     */
    public function warehouseIdFor(ShipmentStatus $status): int
    {
        return $status->mile() === BagMileType::FirstMile
            ? $this->origin_warehouse_id
            : $this->destination_warehouse_id;
    }

    /**
     * Move the shipment one step along its status flow and drag every package it carries
     * along with it. Packages that cannot make the same step (cancelled, returned, …) are
     * left where they are.
     *
     * @throws ValidationException when the flow does not allow the step
     */
    public function transitionTo(ShipmentStatus $status, ?int $staffId = null, string $errorKey = 'status'): void
    {
        if (! $this->status->canTransitionTo($status)) {
            throw ValidationException::withMessages([
                $errorKey => "This shipment is \"{$this->status->label()}\" and cannot move to \"{$status->label()}\".",
            ]);
        }

        DB::transaction(function () use ($status, $staffId) {
            $this->update(['status' => $status]);
            $this->syncPackageStatus($status, $staffId);
        });
    }

    /**
     * Push every package in the shipment to the status the given shipment status implies.
     *
     * @return int the number of packages moved
     */
    public function syncPackageStatus(ShipmentStatus $status, ?int $staffId = null): int
    {
        return Package::transitionBulk(
            $this->packages()->getQuery(),
            $status->packageStatus(),
            staffId: $staffId,
            warehouseId: $this->warehouseIdFor($status),
        );
    }

    /**
     * @param  array{warehouse_id?: int|string, origin_warehouse_id?: int|string, destination_warehouse_id?: int|string, status?: string, type?: string, search?: string}  $filters
     */
    #[Scope]
    protected function filterBy(Builder $query, array $filters): void
    {
        $query
            ->when($filters['warehouse_id'] ?? null, function (Builder $query, $warehouseId) {
                $query->where(function (Builder $query) use ($warehouseId) {
                    $query->where('origin_warehouse_id', $warehouseId)
                        ->orWhere('destination_warehouse_id', $warehouseId);
                });
            })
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
