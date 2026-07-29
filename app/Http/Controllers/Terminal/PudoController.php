<?php

namespace App\Http\Controllers\Terminal;

use App\Enums\BagMileType;
use App\Enums\PackageStatus;
use App\Http\Controllers\Controller;
use App\Models\Bag;
use App\Models\Package;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PudoController extends Controller
{
    /**
     * Display the pudo terminal landing page.
     */
    public function index(): Response
    {
        return Inertia::render('Terminal/Pudo/Index');
    }

    /**
     * Display the handover search/deliver screen.
     */
    public function handover(Request $request): Response
    {
        $staff = $request->user('staff');

        $pudos = $staff->pudos()->where('is_active', true)->orderBy('title')->get();

        $requestedPudoId = $request->integer('pudo_id');
        $selectedPudoId = $pudos->contains('id', $requestedPudoId) ? $requestedPudoId : $pudos->first()?->id;

        $query = trim((string) $request->string('q'));

        return Inertia::render('Terminal/Pudo/Handover', [
            'pudos' => $pudos,
            'selectedPudoId' => $selectedPudoId,
            'query' => $query,
            'result' => $selectedPudoId && $query !== '' ? $this->search($pudos->pluck('id'), $selectedPudoId, $query) : null,
        ]);
    }

    /**
     * Mark a package as delivered from the terminal.
     */
    public function deliver(Request $request, Package $package): RedirectResponse
    {
        $staff = $request->user('staff');

        abort_unless($package->pudo_id && $staff->pudos()->where('pudos.id', $package->pudo_id)->exists(), 403);

        $package->update([
            'status' => PackageStatus::Delivered,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::Delivered,
            'staff_id' => $staff->id,
            'pudo_id' => $package->pudo_id,
        ]);

        return back();
    }

    /**
     * Display the shelving screen for the given pudo/shelf.
     */
    public function shelf(Request $request): Response
    {
        $staff = $request->user('staff');

        $pudos = $staff->pudos()->where('is_active', true)->orderBy('title')->get();

        $requestedPudoId = $request->integer('pudo_id');
        $selectedPudoId = $pudos->contains('id', $requestedPudoId) ? $requestedPudoId : $pudos->first()?->id;

        $shelf = trim((string) $request->string('shelf'));

        $packages = $selectedPudoId && $shelf !== ''
            ? Package::query()
                ->where('pudo_id', $selectedPudoId)
                ->where('pudo_shelf', $shelf)
                ->latest('status_updated_at')
                ->get()
            : collect();

        return Inertia::render('Terminal/Pudo/Shelf', [
            'pudos' => $pudos,
            'selectedPudoId' => $selectedPudoId,
            'shelf' => $shelf,
            'packages' => $packages,
        ]);
    }

    /**
     * Scan a package onto the given shelf.
     */
    public function storeShelfPackage(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'pudo_id' => ['required', 'exists:pudos,id'],
            'shelf' => ['required', 'string', 'max:255'],
            'tracking_number' => ['required', 'string'],
        ]);

        abort_unless($staff->pudos()->where('pudos.id', $data['pudo_id'])->exists(), 403);

        $package = Package::where('tracking_number', $data['tracking_number'])->first();

        if (! $package) {
            throw ValidationException::withMessages(['tracking_number' => 'No package found with this tracking number.']);
        }

        if ($package->pudo_id !== (int) $data['pudo_id']) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is not headed to this pudo.']);
        }

        if ($package->status !== PackageStatus::AcceptedAtPudo) {
            throw ValidationException::withMessages(['tracking_number' => 'This package has not been accepted at the pudo yet.']);
        }

        $package->update([
            'pudo_shelf' => $data['shelf'],
            'status' => PackageStatus::ReadyForPickup,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::ReadyForPickup,
            'staff_id' => $staff->id,
            'pudo_id' => $data['pudo_id'],
        ]);

        return back();
    }

    /**
     * Display the accept-bag screen.
     */
    public function acceptBag(Request $request): Response
    {
        $staff = $request->user('staff');

        $pudos = $staff->pudos()->where('is_active', true)->orderBy('title')->get();

        $requestedPudoId = $request->integer('pudo_id');
        $selectedPudoId = $pudos->contains('id', $requestedPudoId) ? $requestedPudoId : $pudos->first()?->id;

        return Inertia::render('Terminal/Pudo/AcceptBag', [
            'pudos' => $pudos,
            'selectedPudoId' => $selectedPudoId,
        ]);
    }

    /**
     * Accept a last-mile bag, accepting every package it contains.
     */
    public function storeAcceptBag(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'pudo_id' => ['required', 'exists:pudos,id'],
            'tracking_number' => ['required', 'string'],
        ]);

        abort_unless($staff->pudos()->where('pudos.id', $data['pudo_id'])->exists(), 403);

        $bag = Bag::where('tracking_number', $data['tracking_number'])->first();

        if (! $bag) {
            throw ValidationException::withMessages(['tracking_number' => 'No bag found with this tracking number.']);
        }

        if ($bag->mile_type !== BagMileType::LastMile || $bag->pudo_id !== (int) $data['pudo_id']) {
            throw ValidationException::withMessages(['tracking_number' => 'This bag is not headed to this pudo.']);
        }

        $packages = $bag->packages()->get();

        if ($packages->isEmpty()) {
            throw ValidationException::withMessages(['tracking_number' => 'This bag has no packages.']);
        }

        foreach ($packages as $package) {
            if ($package->status !== PackageStatus::OutForDelivery) {
                continue;
            }

            $package->update([
                'status' => PackageStatus::AcceptedAtPudo,
                'status_updated_at' => now(),
            ]);

            $package->statusHistories()->create([
                'status' => PackageStatus::AcceptedAtPudo,
                'staff_id' => $staff->id,
                'pudo_id' => $data['pudo_id'],
            ]);
        }

        return back();
    }

    /**
     * Display the accept-package screen.
     */
    public function acceptPackage(Request $request): Response
    {
        $staff = $request->user('staff');

        $pudos = $staff->pudos()->where('is_active', true)->orderBy('title')->get();

        $requestedPudoId = $request->integer('pudo_id');
        $selectedPudoId = $pudos->contains('id', $requestedPudoId) ? $requestedPudoId : $pudos->first()?->id;

        return Inertia::render('Terminal/Pudo/AcceptPackage', [
            'pudos' => $pudos,
            'selectedPudoId' => $selectedPudoId,
        ]);
    }

    /**
     * Accept a single package at the pudo.
     */
    public function storeAcceptPackage(Request $request): RedirectResponse
    {
        $staff = $request->user('staff');

        $data = $request->validate([
            'pudo_id' => ['required', 'exists:pudos,id'],
            'tracking_number' => ['required', 'string'],
        ]);

        abort_unless($staff->pudos()->where('pudos.id', $data['pudo_id'])->exists(), 403);

        $package = Package::where('tracking_number', $data['tracking_number'])->first();

        if (! $package) {
            throw ValidationException::withMessages(['tracking_number' => 'No package found with this tracking number.']);
        }

        if ($package->pudo_id !== (int) $data['pudo_id']) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is not headed to this pudo.']);
        }

        if ($package->status !== PackageStatus::OutForDelivery) {
            throw ValidationException::withMessages(['tracking_number' => 'This package is not out for delivery to this pudo.']);
        }

        $package->update([
            'status' => PackageStatus::AcceptedAtPudo,
            'status_updated_at' => now(),
        ]);

        $package->statusHistories()->create([
            'status' => PackageStatus::AcceptedAtPudo,
            'staff_id' => $staff->id,
            'pudo_id' => $data['pudo_id'],
        ]);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function search(Collection $allowedPudoIds, int $pudoId, string $query): array
    {
        $user = User::query()->where('pin', $query)->orWhere('code', $query)->first();

        $package = null;

        if (! $user) {
            $package = Package::query()
                ->where('tracking_number', $query)
                ->orWhere('ref_tracking_number_1', $query)
                ->orWhere('ref_tracking_number_2', $query)
                ->first();

            if ($package && $package->pudo_id && $allowedPudoIds->contains($package->pudo_id)) {
                $pudoId = $package->pudo_id;
                $user = $package->user;
            } else {
                $package = null;
            }
        }

        if ($user) {
            $packages = Package::query()
                ->where('user_id', $user->id)
                ->where('pudo_id', $pudoId)
                ->with(['customer', 'originWarehouse', 'destinationWarehouse'])
                ->latest()
                ->get();

            return ['user' => $user, 'packages' => $packages];
        }

        if ($package) {
            $package->load(['receiver', 'customer', 'originWarehouse', 'destinationWarehouse']);

            return ['user' => null, 'package' => $package];
        }

        return ['not_found' => true];
    }
}
