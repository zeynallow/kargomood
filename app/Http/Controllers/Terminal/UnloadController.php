<?php

namespace App\Http\Controllers\Terminal;

use App\Enums\Currency;
use App\Enums\DeliveryType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Package;
use App\Models\Pudo;
use App\Models\Store;
use App\Services\ShippingPriceCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UnloadController extends Controller
{
    /**
     * Display the unload screen for the given first-mile warehouse.
     */
    public function index(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouses = $staff->warehouses()->where('handles_first_mile', true)->orderBy('name')->get();

        $requestedWarehouseId = $request->integer('warehouse_id');
        $selectedWarehouseId = $warehouses->contains('id', $requestedWarehouseId) ? $requestedWarehouseId : $warehouses->first()?->id;

        $packages = $selectedWarehouseId
            ? Package::query()
                ->where('origin_warehouse_id', $selectedWarehouseId)
                ->where('status', PackageStatus::Accepted)
                ->orderByDesc('status_updated_at')
                ->limit(20)
                ->get()
            : collect();

        return Inertia::render('Terminal/Warehouse/Unload', [
            'warehouses' => $warehouses,
            'selectedWarehouseId' => $selectedWarehouseId,
            'packages' => $packages,
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
            'stores' => Store::query()->orderBy('name')->get(['id', 'name']),
            'pudos' => Pudo::query()->where('is_active', true)->orderBy('title')->get(['id', 'title']),
            'types' => PackageType::cases(),
            'deliveryTypes' => DeliveryType::cases(),
            'currencies' => Currency::cases(),
        ]);
    }

    /**
     * Look up a package by tracking number (or either ref tracking number) for unloading.
     */
    public function lookup(Request $request): JsonResponse
    {
        $trackingNumber = trim((string) $request->string('tracking_number'));
        $warehouseId = $request->integer('warehouse_id');

        if ($trackingNumber === '') {
            return response()->json(['status' => 'empty']);
        }

        $package = Package::where(function ($query) use ($trackingNumber) {
            $query->where('tracking_number', $trackingNumber)
                ->orWhere('ref_tracking_number_1', $trackingNumber)
                ->orWhere('ref_tracking_number_2', $trackingNumber);
        })->first();

        if (! $package) {
            return response()->json(['status' => 'not_found']);
        }

        if ($package->origin_warehouse_id !== $warehouseId) {
            return response()->json(['status' => 'wrong_warehouse', 'message' => 'This package does not originate from this warehouse.']);
        }

        if ($package->status !== PackageStatus::Created) {
            return response()->json(['status' => 'already_processed', 'message' => 'This package has already been accepted.']);
        }

        return response()->json([
            'status' => 'found',
            'package' => [
                'id' => $package->id,
                'tracking_number' => $package->tracking_number,
                'type' => $package->type->value,
                'delivery_type' => $package->delivery_type->value,
            ],
        ]);
    }

    /**
     * Accept an existing package at the given warehouse.
     */
    public function accept(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'package_id' => ['required', 'exists:packages,id'],
            'weight' => ['required', 'numeric', 'min:0.01'],
            'width' => ['nullable', 'numeric', 'min:0'],
            'height' => ['nullable', 'numeric', 'min:0'],
            'length' => ['nullable', 'numeric', 'min:0'],
        ]);

        abort_unless(
            $staff->warehouses()->where('warehouses.id', $data['warehouse_id'])->where('handles_first_mile', true)->exists(),
            403
        );

        $package = Package::findOrFail($data['package_id']);

        if ($package->origin_warehouse_id !== (int) $data['warehouse_id']) {
            throw ValidationException::withMessages(['package_id' => 'This package does not originate from this warehouse.']);
        }

        if ($package->status !== PackageStatus::Created) {
            throw ValidationException::withMessages(['package_id' => 'This package has already been accepted.']);
        }

        $package->update([
            'weight' => $data['weight'],
            'width' => $data['width'] ?? null,
            'height' => $data['height'] ?? null,
            'length' => $data['length'] ?? null,
            'status' => PackageStatus::Accepted,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::Accepted,
            'staff_id' => $staff->id,
            'warehouse_id' => $data['warehouse_id'],
        ]);

        return back();
    }

    /**
     * Create a new package and immediately accept it at the given warehouse.
     */
    public function store(Request $request, ShippingPriceCalculator $calculator): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'user_id' => ['required', 'exists:users,id'],
            'customer_id' => ['required', 'exists:customers,id'],
            'delivery_type' => ['required', Rule::enum(DeliveryType::class)],
            'pudo_id' => ['required_if:delivery_type,'.DeliveryType::PudoDelivery->value, 'nullable', 'exists:pudos,id'],
            'destination_warehouse_id' => ['required', 'different:warehouse_id', 'exists:warehouses,id'],
            'type' => ['required', Rule::enum(PackageType::class)],
            'price' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', Rule::enum(Currency::class)],
            'weight' => ['required', 'numeric', 'min:0.01'],
            'width' => ['nullable', 'numeric', 'min:0'],
            'height' => ['nullable', 'numeric', 'min:0'],
            'length' => ['nullable', 'numeric', 'min:0'],
            'store_id' => ['nullable', 'exists:stores,id'],
            'ref_tracking_number_1' => ['nullable', 'string', 'max:255'],
        ]);

        abort_unless(
            $staff->warehouses()->where('warehouses.id', $data['warehouse_id'])->where('handles_first_mile', true)->exists(),
            403
        );

        $warehouseId = $data['warehouse_id'];
        unset($data['warehouse_id']);
        $data['origin_warehouse_id'] = $warehouseId;

        $package = new Package($data);
        $package->quantity = 1;
        $package->tracking_number = 'PKG-'.strtoupper(Str::random(8));
        $package->shipping_currency = Currency::USD;
        $package->shipping_price = $calculator->calculate($data);
        $package->status = PackageStatus::Accepted;
        $package->status_updated_at = now();
        $package->save();

        $package->statusHistories()->create([
            'status' => PackageStatus::Created,
            'staff_id' => $staff->id,
            'warehouse_id' => $warehouseId,
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::Accepted,
            'staff_id' => $staff->id,
            'warehouse_id' => $warehouseId,
        ]);

        return back();
    }
}
