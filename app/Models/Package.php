<?php

namespace App\Models;

use App\Enums\Currency;
use App\Enums\DeliveryType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'tracking_number',
    'ref_tracking_number_1',
    'ref_tracking_number_2',
    'customer_id',
    'user_id',
    'delivery_type',
    'pudo_id',
    'pudo_shelf',
    'status',
    'origin_warehouse_id',
    'destination_warehouse_id',
    'quantity',
    'type',
    'price',
    'currency',
    'shipping_price',
    'shipping_currency',
    'is_paid',
    'weight',
    'height',
    'width',
    'length',
    'store_id',
    'invoice_number',
    'invoice_date',
    'status_updated_at',
    'fm_bag_id',
    'lm_bag_id',
    'warehouse_id',
])]
class Package extends Model
{
    protected function casts(): array
    {
        return [
            'delivery_type' => DeliveryType::class,
            'status' => PackageStatus::class,
            'type' => PackageType::class,
            'currency' => Currency::class,
            'shipping_currency' => Currency::class,
            'price' => 'decimal:2',
            'shipping_price' => 'decimal:2',
            'weight' => 'decimal:2',
            'height' => 'decimal:2',
            'width' => 'decimal:2',
            'length' => 'decimal:2',
            'is_paid' => 'boolean',
            'invoice_date' => 'date',
            'status_updated_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pudo(): BelongsTo
    {
        return $this->belongsTo(Pudo::class);
    }

    public function originWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'origin_warehouse_id');
    }

    public function destinationWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'destination_warehouse_id');
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function firstMileBag(): BelongsTo
    {
        return $this->belongsTo(Bag::class, 'fm_bag_id');
    }

    public function lastMileBag(): BelongsTo
    {
        return $this->belongsTo(Bag::class, 'lm_bag_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(PackageProduct::class);
    }

    public function receiver(): HasOne
    {
        return $this->hasOne(PackageReceiver::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(PackageStatusHistory::class);
    }

    public function customs(): HasOne
    {
        return $this->hasOne(PackageCustoms::class);
    }

    /**
     * @param  array{warehouse_id?: int|string, scope?: string, status?: string, type?: string, delivery_type?: string, date_from?: string, date_to?: string, search?: string}  $filters
     */
    #[Scope]
    protected function filterBy(Builder $query, array $filters): void
    {
        $query
            ->when($filters['warehouse_id'] ?? null, function (Builder $query, $warehouseId) use ($filters) {
                match ($filters['scope'] ?? 'both') {
                    'origin' => $query->where('origin_warehouse_id', $warehouseId),
                    'destination' => $query->where('destination_warehouse_id', $warehouseId),
                    default => $query->where(function (Builder $query) use ($warehouseId) {
                        $query->where('origin_warehouse_id', $warehouseId)
                            ->orWhere('destination_warehouse_id', $warehouseId);
                    }),
                };
            })
            ->when($filters['status'] ?? null, fn (Builder $query, $status) => $query->where('status', $status))
            ->when($filters['type'] ?? null, fn (Builder $query, $type) => $query->where('type', $type))
            ->when($filters['delivery_type'] ?? null, fn (Builder $query, $deliveryType) => $query->where('delivery_type', $deliveryType))
            ->when($filters['date_from'] ?? null, fn (Builder $query, $date) => $query->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $query, $date) => $query->whereDate('created_at', '<=', $date))
            ->when($filters['search'] ?? null, fn (Builder $query, $search) => $query->where('tracking_number', 'like', "%{$search}%"));
    }
}
