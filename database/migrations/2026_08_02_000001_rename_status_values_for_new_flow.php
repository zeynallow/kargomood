<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Package statuses, old value => new value. Order matters: `in_transit` has to free up
     * its name before `out_for_delivery` can take it.
     *
     * @var array<string, string>
     */
    private array $packageStatuses = [
        'in_transit' => 'in_bag',
        'arrived_at_destination' => 'accepted_at_central_warehouse',
        'out_for_delivery' => 'in_transit',
        'accepted_at_pudo' => 'received_at_pudo',
    ];

    /**
     * @var array<string, string>
     */
    private array $shipmentStatuses = [
        'preparing' => 'awaiting_shipment',
        'arrived' => 'accepted_at_central_warehouse',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // `in_warehouse` was never written by the app and has no place in the new flow.
        $this->renamePackageStatus('in_warehouse', 'accepted');

        foreach ($this->packageStatuses as $from => $to) {
            $this->renamePackageStatus($from, $to);
        }

        foreach ($this->shipmentStatuses as $from => $to) {
            DB::table('shipments')->where('status', $from)->update(['status' => $to]);
        }
    }

    /**
     * Reverse the migrations. `in_warehouse` is not restored: it merged into `accepted`
     * and the two can no longer be told apart.
     */
    public function down(): void
    {
        foreach (array_reverse($this->packageStatuses, true) as $from => $to) {
            $this->renamePackageStatus($to, $from);
        }

        foreach ($this->shipmentStatuses as $from => $to) {
            DB::table('shipments')->where('status', $to)->update(['status' => $from]);
        }
    }

    private function renamePackageStatus(string $from, string $to): void
    {
        DB::table('packages')->where('status', $from)->update(['status' => $to]);
        DB::table('package_status_histories')->where('status', $from)->update(['status' => $to]);
    }
};
