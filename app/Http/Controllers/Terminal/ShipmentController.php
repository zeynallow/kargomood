<?php

namespace App\Http\Controllers\Terminal;

use App\Enums\BagMileType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use App\Enums\ShipmentStatus;
use App\Http\Controllers\Controller;
use App\Models\Bag;
use App\Models\Package;
use App\Models\Shipment;
use App\Models\Staff;
use App\Models\Warehouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ShipmentController extends Controller
{
    /**
     * Display the shipments the given warehouse takes part in: the ones it sends out
     * (first mile) and the ones it receives (last mile).
     */
    public function index(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouses = $staff->warehouses()->orderBy('name')->get();

        $requestedWarehouseId = $request->integer('warehouse_id');
        $selectedWarehouseId = $warehouses->contains('id', $requestedWarehouseId) ? $requestedWarehouseId : $warehouses->first()?->id;
        $selectedWarehouse = $warehouses->firstWhere('id', $selectedWarehouseId);

        $shipments = $selectedWarehouseId
            ? Shipment::query()
                ->filterBy(['warehouse_id' => $selectedWarehouseId])
                ->with(['originWarehouse', 'destinationWarehouse'])
                ->withCount('bags')
                ->latest()
                ->get()
            : collect();

        return Inertia::render('Terminal/Shipments/Index', [
            'warehouses' => $warehouses,
            'selectedWarehouseId' => $selectedWarehouseId,
            'canCreate' => (bool) $selectedWarehouse?->handles_first_mile,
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
            'status' => ShipmentStatus::AwaitingShipment,
            'staff_id' => $staff->id,
        ]);

        return to_route('terminal.shipments.show', $shipment->id);
    }

    /**
     * Display the specified shipment with its scanned bags and the status steps the
     * warehouse being operated from is allowed to take.
     */
    public function show(Request $request, Shipment $shipment): Response
    {
        $staff = $request->user('staff');
        $mile = $this->mileFor($staff, $shipment);

        $shipment->load(['originWarehouse', 'destinationWarehouse', 'bags']);

        return Inertia::render('Terminal/Shipments/Show', [
            'shipment' => $shipment,
            'mile' => $mile,
            'mileStatuses' => ShipmentStatus::forMile($mile),
            'nextStatuses' => $this->allowedNextStatuses($shipment, $mile),
            'canAddBags' => $mile === BagMileType::FirstMile && $shipment->status === ShipmentStatus::AwaitingShipment,
        ]);
    }

    /**
     * Advance the shipment to its next status, taking every package it carries along.
     */
    public function updateStatus(Request $request, Shipment $shipment): RedirectResponse
    {
        $staff = $request->user('staff');
        $mile = $this->mileFor($staff, $shipment);

        $data = $request->validate([
            'status' => ['required', Rule::enum(ShipmentStatus::class)],
        ]);

        $status = ShipmentStatus::from($data['status']);

        if ($status->mile() !== $mile) {
            throw ValidationException::withMessages([
                'status' => "\"{$status->label()}\" is not a status this warehouse can set on the shipment.",
            ]);
        }

        $shipment->transitionTo($status, $staff->id);

        return back();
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

        if ($shipment->status !== ShipmentStatus::AwaitingShipment) {
            throw ValidationException::withMessages([
                'tracking_number' => 'This shipment has already departed and can no longer take bags.',
            ]);
        }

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

        if ($bag->packages()->doesntExist()) {
            throw ValidationException::withMessages(['tracking_number' => 'This bag has no packages.']);
        }

        DB::transaction(function () use ($bag, $shipment, $staff) {
            $bag->update(['shipment_id' => $shipment->id]);

            Package::transitionBulk(
                $bag->packages()->getQuery(),
                PackageStatus::InShipment,
                staffId: $staff->id,
                warehouseId: $shipment->origin_warehouse_id,
            );
        });

        return back();
    }

    /**
     * Which side of the shipment the staff member is working from. Staff at the origin
     * warehouse drive the first-mile statuses, staff at the destination the last-mile ones;
     * anyone assigned to neither has no business on this shipment.
     */
    private function mileFor(Staff $staff, Shipment $shipment): BagMileType
    {
        if ($staff->warehouses()->where('warehouses.id', $shipment->origin_warehouse_id)->exists()) {
            return BagMileType::FirstMile;
        }

        abort_unless($staff->warehouses()->where('warehouses.id', $shipment->destination_warehouse_id)->exists(), 403);

        return BagMileType::LastMile;
    }

    /**
     * @return list<ShipmentStatus>
     */
    private function allowedNextStatuses(Shipment $shipment, BagMileType $mile): array
    {
        return array_values(array_filter(
            $shipment->status->allowedNext(),
            fn (ShipmentStatus $status) => $status->mile() === $mile,
        ));
    }
}
