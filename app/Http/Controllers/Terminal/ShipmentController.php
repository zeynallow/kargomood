<?php

namespace App\Http\Controllers\Terminal;

use App\Enums\BagMileType;
use App\Enums\PackageType;
use App\Enums\ShipmentStatus;
use App\Http\Controllers\Controller;
use App\Models\Bag;
use App\Models\Shipment;
use App\Models\Warehouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ShipmentController extends Controller
{
    /**
     * Display shipments originating from the given first-mile warehouse.
     */
    public function index(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouses = $staff->warehouses()->where('handles_first_mile', true)->orderBy('name')->get();

        $requestedWarehouseId = $request->integer('warehouse_id');
        $selectedWarehouseId = $warehouses->contains('id', $requestedWarehouseId) ? $requestedWarehouseId : $warehouses->first()?->id;

        $shipments = $selectedWarehouseId
            ? Shipment::query()
                ->where('origin_warehouse_id', $selectedWarehouseId)
                ->with('destinationWarehouse')
                ->withCount('bags')
                ->latest()
                ->get()
            : collect();

        return Inertia::render('Terminal/Shipments/Index', [
            'warehouses' => $warehouses,
            'selectedWarehouseId' => $selectedWarehouseId,
            'shipments' => $shipments,
        ]);
    }

    /**
     * Show the form for creating a new shipment from the given warehouse.
     */
    public function create(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouseId = $request->integer('warehouse_id');
        abort_unless($staff->warehouses()->where('warehouses.id', $warehouseId)->where('handles_first_mile', true)->exists(), 403);

        return Inertia::render('Terminal/Shipments/Create', [
            'warehouseId' => $warehouseId,
            'types' => PackageType::cases(),
            'destinationWarehouses' => Warehouse::query()->where('id', '!=', $warehouseId)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Store a newly created shipment and enter it.
     */
    public function store(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'type' => ['required', Rule::enum(PackageType::class)],
            'destination_warehouse_id' => ['required', 'different:warehouse_id', 'exists:warehouses,id'],
            'awb_number' => ['required', 'string', 'max:255', 'unique:shipments,awb_number'],
        ]);

        abort_unless($staff->warehouses()->where('warehouses.id', $data['warehouse_id'])->where('handles_first_mile', true)->exists(), 403);

        $shipment = Shipment::create([
            'tracking_number' => 'SHP-'.strtoupper(Str::random(8)),
            'type' => $data['type'],
            'origin_warehouse_id' => $data['warehouse_id'],
            'destination_warehouse_id' => $data['destination_warehouse_id'],
            'awb_number' => $data['awb_number'],
            'status' => ShipmentStatus::Preparing,
            'staff_id' => $staff->id,
        ]);

        return to_route('terminal.shipments.show', $shipment->id);
    }

    /**
     * Display the specified shipment with its scanned bags.
     */
    public function show(Request $request, Shipment $shipment): Response
    {
        $staff = $request->user('staff');
        abort_unless($staff->warehouses()->where('warehouses.id', $shipment->origin_warehouse_id)->exists(), 403);

        $shipment->load(['originWarehouse', 'destinationWarehouse', 'bags']);

        return Inertia::render('Terminal/Shipments/Show', [
            'shipment' => $shipment,
        ]);
    }

    /**
     * Scan a bag into the shipment by tracking number.
     */
    public function addBag(Request $request, Shipment $shipment): RedirectResponse
    {
        $staff = $request->user('staff');
        abort_unless($staff->warehouses()->where('warehouses.id', $shipment->origin_warehouse_id)->exists(), 403);

        $data = $request->validate([
            'tracking_number' => ['required', 'string'],
        ]);

        $bag = Bag::where('tracking_number', $data['tracking_number'])->first();

        if (! $bag) {
            throw ValidationException::withMessages(['tracking_number' => 'No bag found with this tracking number.']);
        }

        if ($bag->mile_type !== BagMileType::FirstMile) {
            throw ValidationException::withMessages(['tracking_number' => 'Only first-mile bags can be added to a shipment.']);
        }

        if ($bag->warehouse_id !== $shipment->origin_warehouse_id) {
            throw ValidationException::withMessages(['tracking_number' => 'This bag is not at this shipment\'s origin warehouse.']);
        }

        if ($bag->type !== $shipment->type) {
            throw ValidationException::withMessages(['tracking_number' => 'This bag\'s type does not match the shipment\'s type.']);
        }

        if ($bag->shipment_id) {
            throw ValidationException::withMessages(['tracking_number' => 'This bag is already in a shipment.']);
        }

        $bag->update(['shipment_id' => $shipment->id]);

        return back();
    }
}
