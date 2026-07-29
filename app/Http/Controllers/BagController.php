<?php

namespace App\Http\Controllers;

use App\Models\Bag;
use App\Models\Staff;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BagController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['warehouse_id', 'staff_id', 'search']);

        $bags = Bag::query()
            ->filterBy($filters)
            ->with(['staff', 'warehouse'])
            ->latest()
            ->paginate(25)
            ->withQueryString();

        $bags->getCollection()->each(fn (Bag $bag) => $bag->packages_count = $bag->packages()->count());

        return Inertia::render('Bags/Index', [
            'bags' => $bags,
            'filters' => $filters,
            'staffOptions' => Staff::query()->select('id', 'name')->orderBy('name')->get(),
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Bag $bag): Response
    {
        $bag->load(['staff', 'warehouse', 'pudo', 'shipment']);
        $bag->setRelation('packages', $bag->packages()->with(['customer', 'originWarehouse', 'destinationWarehouse'])->get());

        return Inertia::render('Bags/Show', [
            'bag' => $bag,
        ]);
    }
}
