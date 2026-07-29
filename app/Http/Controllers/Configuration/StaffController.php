<?php

namespace App\Http\Controllers\Configuration;

use App\Http\Controllers\Controller;
use App\Models\Pudo;
use App\Models\Role;
use App\Models\Staff;
use App\Models\Warehouse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        return Inertia::render('Configuration/Staff/Index', [
            'staff' => Staff::query()->with(['roles', 'warehouses', 'pudos'])->orderBy('name')->paginate(25),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Configuration/Staff/Create', [
            'roles' => Role::query()->select('id', 'name')->orderBy('name')->get(),
            'warehouses' => Warehouse::query()->select('id', 'name')->orderBy('name')->get(),
            'pudos' => Pudo::query()->select('id', 'title')->orderBy('title')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:staff,email'],
            'password' => ['required', 'string', 'min:8'],
            'roles' => ['array'],
            'roles.*' => ['exists:roles,id'],
            'warehouses' => ['array'],
            'warehouses.*' => ['exists:warehouses,id'],
            'pudos' => ['array'],
            'pudos.*' => ['exists:pudos,id'],
        ]);

        $staff = Staff::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);

        $staff->roles()->sync($data['roles'] ?? []);
        $staff->warehouses()->sync($data['warehouses'] ?? []);
        $staff->pudos()->sync($data['pudos'] ?? []);

        return to_route('configuration.staff.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Staff $staff): Response
    {
        $staff->load(['roles', 'warehouses', 'pudos']);

        return Inertia::render('Configuration/Staff/Edit', [
            'staffMember' => $staff,
            'roles' => Role::query()->select('id', 'name')->orderBy('name')->get(),
            'warehouses' => Warehouse::query()->select('id', 'name')->orderBy('name')->get(),
            'pudos' => Pudo::query()->select('id', 'title')->orderBy('title')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Staff $staff): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:staff,email,'.$staff->id],
            'password' => ['nullable', 'string', 'min:8'],
            'roles' => ['array'],
            'roles.*' => ['exists:roles,id'],
            'warehouses' => ['array'],
            'warehouses.*' => ['exists:warehouses,id'],
            'pudos' => ['array'],
            'pudos.*' => ['exists:pudos,id'],
        ]);

        $staff->update([
            'name' => $data['name'],
            'email' => $data['email'],
            ...(! empty($data['password']) ? ['password' => $data['password']] : []),
        ]);

        $staff->roles()->sync($data['roles'] ?? []);
        $staff->warehouses()->sync($data['warehouses'] ?? []);
        $staff->pudos()->sync($data['pudos'] ?? []);

        return to_route('configuration.staff.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Staff $staff): RedirectResponse
    {
        $staff->delete();

        return to_route('configuration.staff.index');
    }
}
