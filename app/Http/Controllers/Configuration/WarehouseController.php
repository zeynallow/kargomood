<?php

namespace App\Http\Controllers\Configuration;

use App\Http\Controllers\Controller;
use App\Models\Country;
use App\Models\Warehouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class WarehouseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('Configuration/Warehouses/Index', [
            'warehouses' => Warehouse::query()->with('country')->orderBy('name')->paginate(25),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Configuration/Warehouses/Create', [
            'countries' => Country::query()->select('id', 'name')->orderBy('name')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        Warehouse::create($data);

        return to_route('configuration.warehouses.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Warehouse $warehouse): Response
    {
        return Inertia::render('Configuration/Warehouses/Edit', [
            'warehouse' => $warehouse,
            'countries' => Country::query()->select('id', 'name')->orderBy('name')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Warehouse $warehouse): RedirectResponse
    {
        $data = $this->validated($request);

        $warehouse->update($data);

        return to_route('configuration.warehouses.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Warehouse $warehouse): RedirectResponse
    {
        $warehouse->delete();

        return to_route('configuration.warehouses.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'country_id' => ['required', 'exists:countries,id'],
            'handles_first_mile' => ['boolean'],
            'handles_last_mile' => ['boolean'],
        ]);

        $data['handles_first_mile'] ??= false;
        $data['handles_last_mile'] ??= false;

        if (! $data['handles_first_mile'] && ! $data['handles_last_mile']) {
            throw ValidationException::withMessages([
                'handles_first_mile' => 'A warehouse must handle at least first-mile or last-mile.',
            ]);
        }

        return $data;
    }
}
