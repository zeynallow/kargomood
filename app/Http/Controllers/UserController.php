<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserWalletTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Search users by name, email, code, phone number or PIN.
     */
    public function search(Request $request): JsonResponse
    {
        $search = trim((string) $request->string('q'));

        $users = $search === ''
            ? collect()
            : User::query()
                ->filterBy(['search' => $search])
                ->orderBy('name')
                ->limit(10)
                ->get(['id', 'name', 'email', 'code', 'phone_number', 'pin']);

        return response()->json($users);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['search']);

        $users = User::query()
            ->filterBy($filters)
            ->withCount('packages')
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Users/Index', [
            'users' => $users,
            'filters' => $filters,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user): Response
    {
        $packages = $user->packages()
            ->with(['customer', 'originWarehouse', 'destinationWarehouse'])
            ->latest()
            ->paginate(25)
            ->withQueryString();

        $wallets = $user->wallets()->orderBy('currency')->get();

        $transactions = UserWalletTransaction::query()
            ->whereIn('user_wallet_id', $wallets->pluck('id'))
            ->with(['wallet', 'staff', 'payable'])
            ->latest()
            ->limit(50)
            ->get();

        return Inertia::render('Users/Show', [
            'user' => $user,
            'packages' => $packages,
            'wallets' => $wallets,
            'transactions' => $transactions,
        ]);
    }
}
