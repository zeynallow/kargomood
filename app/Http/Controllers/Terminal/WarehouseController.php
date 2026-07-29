<?php

namespace App\Http\Controllers\Terminal;

use App\Http\Controllers\Controller;
use App\Models\Bag;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WarehouseController extends Controller
{
    /**
     * Display the warehouse terminal.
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

        return Inertia::render('Terminal/Warehouse/Index', [
            'warehouses' => $warehouses,
            'selectedWarehouseId' => $selectedWarehouseId,
            'bags' => $bags,
        ]);
    }
}
