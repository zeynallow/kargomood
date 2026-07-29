<?php

namespace App\Http\Controllers\Terminal;

use App\Enums\BagMileType;
use App\Enums\DeliveryType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use App\Http\Controllers\Controller;
use App\Models\Bag;
use App\Models\Package;
use App\Models\Pudo;
use App\Models\Warehouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BagController extends Controller
{
    /**
     * Display the bags at the given warehouse.
     */
    public function index(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouses = $staff->warehouses()->orderBy('name')->get();

        $requestedWarehouseId = $request->integer('warehouse_id');
        $selectedWarehouseId = $warehouses->contains('id', $requestedWarehouseId) ? $requestedWarehouseId : $warehouses->first()?->id;

        $bags = $selectedWarehouseId
            ? Bag::query()
                ->where('warehouse_id', $selectedWarehouseId)
                ->with('pudo')
                ->latest()
                ->get()
                ->each(fn (Bag $bag) => $bag->packages_count = $bag->packages()->count())
            : collect();

        return Inertia::render('Terminal/Warehouse/Bags/Index', [
            'warehouses' => $warehouses,
            'selectedWarehouseId' => $selectedWarehouseId,
            'bags' => $bags,
        ]);
    }

    /**
     * Show the form for creating a new bag for the given warehouse.
     */
    public function create(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouseId = $request->integer('warehouse_id');
        abort_unless($staff->warehouses()->where('warehouses.id', $warehouseId)->exists(), 403);

        return Inertia::render('Terminal/Warehouse/BagCreate', [
            'warehouse' => Warehouse::findOrFail($warehouseId),
            'types' => PackageType::cases(),
            'pudos' => Pudo::query()->where('is_active', true)->orderBy('title')->get(['id', 'title']),
        ]);
    }

    /**
     * Store a newly created bag and enter it.
     */
    public function store(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'mile_type' => ['required', Rule::enum(BagMileType::class)],
            'type' => ['required_if:mile_type,'.BagMileType::FirstMile->value, 'nullable', Rule::enum(PackageType::class)],
            'pudo_id' => ['required_if:mile_type,'.BagMileType::LastMile->value, 'nullable', 'exists:pudos,id'],
        ]);

        abort_unless($staff->warehouses()->where('warehouses.id', $data['warehouse_id'])->exists(), 403);

        $warehouse = Warehouse::findOrFail($data['warehouse_id']);
        $isFirstMile = $data['mile_type'] === BagMileType::FirstMile->value;

        if ($isFirstMile && ! $warehouse->handles_first_mile) {
            throw ValidationException::withMessages(['mile_type' => 'This warehouse does not handle first-mile bags.']);
        }

        if (! $isFirstMile && ! $warehouse->handles_last_mile) {
            throw ValidationException::withMessages(['mile_type' => 'This warehouse does not handle last-mile bags.']);
        }

        $bag = Bag::create([
            'tracking_number' => 'BAG-'.strtoupper(Str::random(8)),
            'staff_id' => $staff->id,
            'warehouse_id' => $data['warehouse_id'],
            'mile_type' => $data['mile_type'],
            'type' => $isFirstMile ? $data['type'] : null,
            'pudo_id' => $isFirstMile ? null : $data['pudo_id'],
        ]);

        return to_route('terminal.warehouse.bags.show', $bag->id);
    }

    /**
     * Display the specified bag with its scanned packages.
     */
    public function show(Request $request, Bag $bag): Response
    {
        $staff = $request->user('staff');
        abort_unless($staff->warehouses()->where('warehouses.id', $bag->warehouse_id)->exists(), 403);

        $bag->load(['warehouse', 'pudo']);
        $bag->setRelation('packages', $bag->packages()->get());

        return Inertia::render('Terminal/Warehouse/BagShow', [
            'bag' => $bag,
        ]);
    }

    /**
     * Scan a package into the bag by tracking number.
     */
    public function addPackage(Request $request, Bag $bag): RedirectResponse
    {
        $staff = $request->user('staff');
        abort_unless($staff->warehouses()->where('warehouses.id', $bag->warehouse_id)->exists(), 403);

        $data = $request->validate([
            'tracking_number' => ['required', 'string'],
        ]);

        $package = Package::where('tracking_number', $data['tracking_number'])->first();

        if (! $package) {
            throw ValidationException::withMessages(['tracking_number' => 'No package found with this tracking number.']);
        }

        if ($bag->mile_type === BagMileType::FirstMile) {
            $this->addToFirstMileBag($bag, $package, $staff->id);
        } else {
            $this->addToLastMileBag($bag, $package, $staff->id);
        }

        return back();
    }

    private function addToFirstMileBag(Bag $bag, Package $package, int $staffId): void
    {
        if ($package->origin_warehouse_id !== $bag->warehouse_id) {
            throw ValidationException::withMessages(['tracking_number' => 'This package does not originate from this warehouse.']);
        }

        if ($package->type !== $bag->type) {
            throw ValidationException::withMessages(['tracking_number' => 'This package\'s type does not match the bag\'s type.']);
        }

        if ($package->fm_bag_id) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is already in a first-mile bag.']);
        }

        if ($package->status !== PackageStatus::Accepted) {
            throw ValidationException::withMessages(['tracking_number' => 'This package has not been accepted at the warehouse yet.']);
        }

        $package->update([
            'fm_bag_id' => $bag->id,
            'status' => PackageStatus::InTransit,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::InTransit,
            'staff_id' => $staffId,
            'warehouse_id' => $bag->warehouse_id,
        ]);
    }

    private function addToLastMileBag(Bag $bag, Package $package, int $staffId): void
    {
        if ($package->destination_warehouse_id !== $bag->warehouse_id) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is not destined for this warehouse.']);
        }

        if ($package->delivery_type !== DeliveryType::PudoDelivery || $package->pudo_id !== $bag->pudo_id) {
            throw ValidationException::withMessages(['tracking_number' => "This package is not headed to this bag's pudo."]);
        }

        if ($package->lm_bag_id) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is already in a last-mile bag.']);
        }

        if ($package->status !== PackageStatus::Sorting) {
            throw ValidationException::withMessages(['tracking_number' => 'This package has not been sorted yet.']);
        }

        $package->update([
            'lm_bag_id' => $bag->id,
            'status' => PackageStatus::OutForDelivery,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::OutForDelivery,
            'staff_id' => $staffId,
            'warehouse_id' => $bag->warehouse_id,
        ]);
    }
}
