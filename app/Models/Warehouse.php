<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['country_id', 'name', 'handles_first_mile', 'handles_last_mile'])]
class Warehouse extends Model
{
    protected function casts(): array
    {
        return [
            'handles_first_mile' => 'boolean',
            'handles_last_mile' => 'boolean',
        ];
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function staff(): BelongsToMany
    {
        return $this->belongsToMany(Staff::class, 'staff_warehouses');
    }

    public function originPackages(): HasMany
    {
        return $this->hasMany(Package::class, 'origin_warehouse_id');
    }

    public function destinationPackages(): HasMany
    {
        return $this->hasMany(Package::class, 'destination_warehouse_id');
    }

    public function bags(): HasMany
    {
        return $this->hasMany(Bag::class);
    }
}
