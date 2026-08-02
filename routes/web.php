<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\BagController;
use App\Http\Controllers\Configuration\CountryController;
use App\Http\Controllers\Configuration\CustomerController;
use App\Http\Controllers\Configuration\PudoController;
use App\Http\Controllers\Configuration\RoleController;
use App\Http\Controllers\Configuration\StaffController;
use App\Http\Controllers\Configuration\TariffController;
use App\Http\Controllers\Configuration\WarehouseController;
use App\Http\Controllers\PackageController;
use App\Http\Controllers\ShipmentController;
use App\Http\Controllers\StoreController;
use App\Http\Controllers\Terminal\BagController as TerminalBagController;
use App\Http\Controllers\Terminal\CheckStatusController as TerminalCheckStatusController;
use App\Http\Controllers\Terminal\PudoController as TerminalPudoController;
use App\Http\Controllers\Terminal\ShipmentController as TerminalShipmentController;
use App\Http\Controllers\Terminal\SortingController as TerminalSortingController;
use App\Http\Controllers\Terminal\UnloadController as TerminalUnloadController;
use App\Http\Controllers\Terminal\WarehouseController as TerminalWarehouseController;
use App\Http\Controllers\TerminalController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/packages');

Route::middleware('guest:staff')->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
});

Route::middleware('auth:staff')->group(function () {
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    Route::resource('packages', PackageController::class)->only(['index', 'show', 'create', 'store']);
    Route::get('packages/{package}/label', [PackageController::class, 'label'])->name('packages.label');
    Route::resource('bags', BagController::class)->only(['index', 'show']);
    Route::get('users/search', [UserController::class, 'search'])->name('users.search');
    Route::resource('users', UserController::class)->only(['index', 'show']);
    Route::post('stores', [StoreController::class, 'store'])->name('stores.store');
    Route::resource('shipments', ShipmentController::class)->only(['index', 'show']);
    Route::patch('shipments/{shipment}/status', [ShipmentController::class, 'updateStatus'])->name('shipments.status.update');

    Route::name('terminal.')->prefix('terminal')->group(function () {
        Route::get('/', [TerminalController::class, 'index'])->name('index');

        Route::get('warehouse', [TerminalWarehouseController::class, 'index'])->name('warehouse');
        Route::get('warehouse/bags', [TerminalBagController::class, 'index'])->name('warehouse.bags.index');
        Route::get('warehouse/bags/create', [TerminalBagController::class, 'create'])->name('warehouse.bags.create');
        Route::post('warehouse/bags', [TerminalBagController::class, 'store'])->name('warehouse.bags.store');
        Route::get('warehouse/bags/{bag}', [TerminalBagController::class, 'show'])->name('warehouse.bags.show');
        Route::post('warehouse/bags/{bag}/packages', [TerminalBagController::class, 'addPackage'])->name('warehouse.bags.packages.store');

        Route::get('warehouse/sorting', [TerminalSortingController::class, 'index'])->name('warehouse.sorting');
        Route::post('warehouse/sorting/packages', [TerminalSortingController::class, 'store'])->name('warehouse.sorting.packages.store');

        Route::get('warehouse/check-status', [TerminalCheckStatusController::class, 'index'])->name('warehouse.check-status');

        Route::get('warehouse/unload', [TerminalUnloadController::class, 'index'])->name('warehouse.unload');
        Route::get('warehouse/unload/lookup', [TerminalUnloadController::class, 'lookup'])->name('warehouse.unload.lookup');
        Route::post('warehouse/unload/accept', [TerminalUnloadController::class, 'accept'])->name('warehouse.unload.accept');
        Route::post('warehouse/unload/packages', [TerminalUnloadController::class, 'store'])->name('warehouse.unload.packages.store');

        Route::get('pudo', [TerminalPudoController::class, 'index'])->name('pudo');
        Route::get('pudo/handover', [TerminalPudoController::class, 'handover'])->name('pudo.handover');
        Route::post('pudo/handover/{package}/deliver', [TerminalPudoController::class, 'deliver'])->name('pudo.handover.deliver');

        Route::get('pudo/shelf', [TerminalPudoController::class, 'shelf'])->name('pudo.shelf');
        Route::post('pudo/shelf/packages', [TerminalPudoController::class, 'storeShelfPackage'])->name('pudo.shelf.packages.store');

        Route::get('pudo/bags/accept', [TerminalPudoController::class, 'acceptBag'])->name('pudo.bags.accept');
        Route::post('pudo/bags/accept', [TerminalPudoController::class, 'storeAcceptBag'])->name('pudo.bags.accept.store');

        Route::get('pudo/packages/accept', [TerminalPudoController::class, 'acceptPackage'])->name('pudo.packages.accept');
        Route::post('pudo/packages/accept', [TerminalPudoController::class, 'storeAcceptPackage'])->name('pudo.packages.accept.store');

        Route::get('shipments', [TerminalShipmentController::class, 'index'])->name('shipments.index');
        Route::get('shipments/create', [TerminalShipmentController::class, 'create'])->name('shipments.create');
        Route::post('shipments', [TerminalShipmentController::class, 'store'])->name('shipments.store');
        Route::get('shipments/{shipment}', [TerminalShipmentController::class, 'show'])->name('shipments.show');
        Route::post('shipments/{shipment}/bags', [TerminalShipmentController::class, 'addBag'])->name('shipments.bags.store');
        Route::patch('shipments/{shipment}/status', [TerminalShipmentController::class, 'updateStatus'])->name('shipments.status.update');
    });

    Route::name('configuration.')->prefix('configuration')->group(function () {
        Route::resource('countries', CountryController::class)->except('show');
        Route::resource('warehouses', WarehouseController::class)->except('show');
        Route::resource('pudos', PudoController::class)->except('show');
        Route::resource('customers', CustomerController::class)->except('show');
        Route::resource('staff', StaffController::class)->except('show');
        Route::resource('roles', RoleController::class)->except('show');
        Route::resource('tariffs', TariffController::class)->except('show');
    });
});
