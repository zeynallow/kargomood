<?php

namespace App\Http\Controllers;

use App\Enums\PackageType;
use App\Enums\ShipmentStatus;
use App\Models\Shipment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ShipmentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['origin_warehouse_id', 'destination_warehouse_id', 'status', 'type', 'search']);

        $shipments = Shipment::query()
            ->filterBy($filters)
            ->with(['originWarehouse', 'destinationWarehouse'])
            ->withCount('bags')
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Shipments/Index', [
            'shipments' => $shipments,
            'filters' => $filters,
            'statuses' => ShipmentStatus::cases(),
            'types' => PackageType::cases(),
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Shipment $shipment): Response
    {
        $shipment->load(['originWarehouse', 'destinationWarehouse', 'staff', 'bags']);

        return Inertia::render('Shipments/Show', [
            'shipment' => $shipment,
            'statuses' => ShipmentStatus::cases(),
        ]);
    }

    /**
     * Update the shipment's status.
     */
    public function updateStatus(Request $request, Shipment $shipment): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::enum(ShipmentStatus::class)],
        ]);

        $shipment->update($data);

        return back();
    }
}
