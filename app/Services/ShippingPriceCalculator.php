<?php

namespace App\Services;

use App\Enums\TariffCalculationType;
use App\Models\Tariff;

class ShippingPriceCalculator
{
    /**
     * Find the applicable tariff for the given package data and calculate the shipping price.
     *
     * @param  array<string, mixed>  $data
     */
    public function calculate(array $data): ?float
    {
        // Filtered in PHP rather than via whereJsonContains(): on SQLite the unqualified
        // json_each("type") it generates fails to correlate inside the EXISTS subquery.
        $tariff = Tariff::query()
            ->where('delivery_type', $data['delivery_type'])
            ->where('origin_warehouse_id', $data['origin_warehouse_id'])
            ->where('destination_warehouse_id', $data['destination_warehouse_id'])
            ->where('from_kg', '<=', $data['weight'])
            ->where('to_kg', '>=', $data['weight'])
            ->get()
            ->first(fn (Tariff $tariff) => in_array($data['type'], $tariff->type, true));

        if (! $tariff) {
            return null;
        }

        return $tariff->calculation_type === TariffCalculationType::Fixed
            ? (float) $tariff->price
            : round((float) $tariff->price * (float) $data['weight'], 2);
    }
}
