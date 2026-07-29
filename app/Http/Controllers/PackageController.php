<?php

namespace App\Http\Controllers;

use App\Enums\Currency;
use App\Enums\DeliveryType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use App\Enums\TariffCalculationType;
use App\Models\Customer;
use App\Models\Package;
use App\Models\Pudo;
use App\Models\Store;
use App\Models\Tariff;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PackageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['warehouse_id', 'scope', 'status', 'type', 'delivery_type', 'date_from', 'date_to', 'search']);

        $packages = Package::query()
            ->filterBy($filters)
            ->with(['customer', 'originWarehouse', 'destinationWarehouse'])
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Packages/Index', [
            'packages' => $packages,
            'filters' => $filters,
            'statuses' => PackageStatus::cases(),
            'types' => PackageType::cases(),
            'deliveryTypes' => DeliveryType::cases(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Packages/Create', [
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
            'stores' => Store::query()->orderBy('name')->get(['id', 'name']),
            'pudos' => Pudo::query()->where('is_active', true)->orderBy('title')->get(['id', 'title']),
            'types' => PackageType::cases(),
            'deliveryTypes' => DeliveryType::cases(),
            'currencies' => Currency::cases(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'customer_id' => ['required', 'exists:customers,id'],
            'delivery_type' => ['required', Rule::enum(DeliveryType::class)],
            'pudo_id' => ['required_if:delivery_type,'.DeliveryType::PudoDelivery->value, 'nullable', 'exists:pudos,id'],
            'origin_warehouse_id' => ['required', 'exists:warehouses,id'],
            'destination_warehouse_id' => ['required', 'different:origin_warehouse_id', 'exists:warehouses,id'],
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

        $package = new Package($data);
        $package->quantity = 1;
        $package->tracking_number = 'PKG-'.strtoupper(Str::random(8));
        $package->status = PackageStatus::Created;
        $package->status_updated_at = now();
        $package->shipping_currency = Currency::USD;
        $package->shipping_price = $this->calculateShippingPrice($data);
        $package->save();

        $package->statusHistories()->create([
            'status' => PackageStatus::Created,
            'staff_id' => $request->user('staff')->id,
            'warehouse_id' => $package->origin_warehouse_id,
        ]);

        return redirect()->route('packages.show', ['package' => $package->id, 'print' => 1]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Package $package): Response
    {
        $package->load([
            'customer',
            'user',
            'pudo',
            'originWarehouse',
            'destinationWarehouse',
            'store',
            'firstMileBag',
            'lastMileBag',
            'products.category',
            'receiver',
            'statusHistories' => fn ($query) => $query->latest(),
            'statusHistories.staff',
            'statusHistories.warehouse',
            'statusHistories.pudo',
            'customs',
        ]);

        return Inertia::render('Packages/Show', [
            'package' => $package,
            'currencies' => Currency::cases(),
        ]);
    }

    /**
     * Display a printable label for the specified resource.
     */
    public function label(Package $package): Response
    {
        $package->load(['user', 'originWarehouse', 'destinationWarehouse']);

        return Inertia::render('Packages/Label', [
            'package' => $package,
        ]);
    }

    /**
     * Find the applicable tariff for the given package data and calculate the shipping price.
     *
     * @param  array<string, mixed>  $data
     */
    private function calculateShippingPrice(array $data): ?float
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
