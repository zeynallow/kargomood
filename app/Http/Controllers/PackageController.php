<?php

namespace App\Http\Controllers;

use App\Enums\Currency;
use App\Enums\DeliveryType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use App\Models\Package;
use Illuminate\Http\Request;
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
}
