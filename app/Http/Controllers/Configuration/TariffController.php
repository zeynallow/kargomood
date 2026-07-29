<?php

namespace App\Http\Controllers\Configuration;

use App\Enums\DeliveryType;
use App\Enums\PackageType;
use App\Enums\TariffCalculationType;
use App\Http\Controllers\Controller;
use App\Models\Tariff;
use App\Models\Warehouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TariffController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('Configuration/Tariffs/Index', [
            'tariffs' => Tariff::query()->with(['originWarehouse', 'destinationWarehouse'])->latest()->paginate(25),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Configuration/Tariffs/Create', [
            'warehouses' => Warehouse::query()->select('id', 'name')->orderBy('name')->get(),
            'types' => PackageType::cases(),
            'deliveryTypes' => DeliveryType::cases(),
            'calculationTypes' => TariffCalculationType::cases(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        Tariff::create($data);

        return to_route('configuration.tariffs.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Tariff $tariff): Response
    {
        return Inertia::render('Configuration/Tariffs/Edit', [
            'tariff' => $tariff,
            'warehouses' => Warehouse::query()->select('id', 'name')->orderBy('name')->get(),
            'types' => PackageType::cases(),
            'deliveryTypes' => DeliveryType::cases(),
            'calculationTypes' => TariffCalculationType::cases(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Tariff $tariff): RedirectResponse
    {
        $data = $this->validated($request);

        $tariff->update($data);

        return to_route('configuration.tariffs.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Tariff $tariff): RedirectResponse
    {
        $tariff->delete();

        return to_route('configuration.tariffs.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'type' => ['required', 'array', 'min:1'],
            'type.*' => [Rule::enum(PackageType::class)],
            'delivery_type' => ['required', Rule::enum(DeliveryType::class)],
            'origin_warehouse_id' => ['required', 'exists:warehouses,id'],
            'destination_warehouse_id' => ['required', 'different:origin_warehouse_id', 'exists:warehouses,id'],
            'calculation_type' => ['required', Rule::enum(TariffCalculationType::class)],
            'from_kg' => ['required', 'numeric', 'min:0'],
            'to_kg' => ['required', 'numeric', 'gt:from_kg'],
            'price' => ['required', 'numeric', 'min:0'],
        ]);

        return $data;
    }
}
