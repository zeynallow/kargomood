<?php

namespace App\Http\Controllers\Configuration;

use App\Enums\PudoType;
use App\Http\Controllers\Controller;
use App\Models\Country;
use App\Models\Pudo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PudoController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('Configuration/Pudos/Index', [
            'pudos' => Pudo::query()->with('country')->orderBy('title')->paginate(25),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Configuration/Pudos/Create', [
            'countries' => Country::query()->select('id', 'name')->orderBy('name')->get(),
            'types' => PudoType::cases(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        Pudo::create($data);

        return to_route('configuration.pudos.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Pudo $pudo): Response
    {
        return Inertia::render('Configuration/Pudos/Edit', [
            'pudo' => $pudo,
            'countries' => Country::query()->select('id', 'name')->orderBy('name')->get(),
            'types' => PudoType::cases(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Pudo $pudo): RedirectResponse
    {
        $data = $this->validated($request);

        $pudo->update($data);

        return to_route('configuration.pudos.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Pudo $pudo): RedirectResponse
    {
        $pudo->delete();

        return to_route('configuration.pudos.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'string', 'in:'.implode(',', array_column(PudoType::cases(), 'value'))],
            'is_active' => ['boolean'],
            'lat' => ['nullable', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'numeric', 'between:-180,180'],
            'country_id' => ['required', 'exists:countries,id'],
        ]);
    }
}
