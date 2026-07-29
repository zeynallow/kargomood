<?php

namespace App\Models;

use App\Enums\BagMileType;
use App\Enums\PackageType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['tracking_number', 'staff_id', 'warehouse_id', 'mile_type', 'type', 'pudo_id', 'shipment_id'])]
class Bag extends Model
{
    protected function casts(): array
    {
        return [
            'mile_type' => BagMileType::class,
            'type' => PackageType::class,
        ];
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

    public function shipment(): BelongsTo
    {
        return $this->belongsTo(Shipment::class);
    }

    /**
     * A bag is always either first-mile or last-mile, so this picks whichever foreign key applies.
     * Because it depends on $this->mile_type, it must be called directly (e.g. $bag->packages()->get())
     * rather than via with()/load()/withCount(), which resolve relations against an empty prototype.
     */
    public function packages(): HasMany
    {
        $foreignKey = $this->mile_type === BagMileType::LastMile ? 'lm_bag_id' : 'fm_bag_id';

        return $this->hasMany(Package::class, $foreignKey);
    }

    /**
     * @param  array{warehouse_id?: int|string, staff_id?: int|string, search?: string}  $filters
     */
    #[Scope]
    protected function filterBy(Builder $query, array $filters): void
    {
        $query
            ->when($filters['warehouse_id'] ?? null, fn (Builder $query, $warehouseId) => $query->where('warehouse_id', $warehouseId))
            ->when($filters['staff_id'] ?? null, fn (Builder $query, $staffId) => $query->where('staff_id', $staffId))
            ->when($filters['search'] ?? null, fn (Builder $query, $search) => $query->where('tracking_number', 'like', "%{$search}%"));
    }
}
