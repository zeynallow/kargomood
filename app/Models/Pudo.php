<?php

namespace App\Models;

use App\Enums\PudoType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['country_id', 'name', 'title', 'address', 'phone_number', 'type', 'is_active', 'lat', 'lng'])]
class Pudo extends Model
{
    protected function casts(): array
    {
        return [
            'type' => PudoType::class,
            'is_active' => 'boolean',
            'lat' => 'decimal:7',
            'lng' => 'decimal:7',
        ];
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function staff(): BelongsToMany
    {
        return $this->belongsToMany(Staff::class, 'staff_pudos');
    }

    public function packages(): HasMany
    {
        return $this->hasMany(Package::class);
    }
}
