<?php

namespace App\Http\Controllers\Terminal;

use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckStatusController extends Controller
{
    /**
     * Look up a package by tracking number and show a status summary.
     */
    public function index(Request $request): Response
    {
        $trackingNumber = trim((string) $request->string('tracking_number'));

        $package = null;

        if ($trackingNumber !== '') {
            $package = Package::query()
                ->where('tracking_number', $trackingNumber)
                ->with([
                    'originWarehouse',
                    'destinationWarehouse',
                    'pudo',
                    'statusHistories' => fn ($query) => $query->latest(),
                    'statusHistories.staff',
                    'statusHistories.warehouse',
                    'statusHistories.pudo',
                ])
                ->first();
        }

        return Inertia::render('Terminal/Warehouse/CheckStatus', [
            'trackingNumber' => $trackingNumber,
            'package' => $package,
            'searched' => $trackingNumber !== '',
        ]);
    }
}
