<?php

namespace App\Http\Controllers\Terminal;

use App\Enums\PackageStatus;
use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SortingController extends Controller
{
    /**
     * Display the sorting screen for the given last-mile warehouse.
     */
    public function index(Request $request): Response
    {
        $staff = $request->user('staff');

        $warehouses = $staff->warehouses()->where('handles_last_mile', true)->orderBy('name')->get();

        $requestedWarehouseId = $request->integer('warehouse_id');
        $selectedWarehouseId = $warehouses->contains('id', $requestedWarehouseId) ? $requestedWarehouseId : $warehouses->first()?->id;

        $packages = $selectedWarehouseId
            ? Package::query()
                ->where('destination_warehouse_id', $selectedWarehouseId)
                ->where('status', PackageStatus::Sorting)
                ->orderByDesc('status_updated_at')
                ->get()
            : collect();

        return Inertia::render('Terminal/Warehouse/Sorting', [
            'warehouses' => $warehouses,
            'selectedWarehouseId' => $selectedWarehouseId,
            'packages' => $packages,
        ]);
    }

    /**
     * Scan a package into sorting at the given warehouse.
     */
    public function store(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'tracking_number' => ['required', 'string'],
        ]);

        abort_unless(
            $staff->warehouses()->where('warehouses.id', $data['warehouse_id'])->where('handles_last_mile', true)->exists(),
            403
        );

        $package = Package::where('tracking_number', $data['tracking_number'])->first();

        if (! $package) {
            throw ValidationException::withMessages(['tracking_number' => 'No package found with this tracking number.']);
        }

        if ($package->destination_warehouse_id !== (int) $data['warehouse_id']) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is not destined for this warehouse.']);
        }

        if ($package->status !== PackageStatus::ArrivedAtDestination) {
            throw ValidationException::withMessages(['tracking_number' => 'This package has not arrived at the destination warehouse yet.']);
        }

        $package->update([
            'status' => PackageStatus::Sorting,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::Sorting,
            'staff_id' => $staff->id,
            'warehouse_id' => $data['warehouse_id'],
        ]);

        return back();
    }
}
