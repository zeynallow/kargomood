<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * These are the columns a shipment-wide status change joins on. SQLite does not index
     * foreign keys on its own, so without them every bulk update scans the packages table.
     */
    public function up(): void
    {
        Schema::table('bags', function (Blueprint $table) {
            $table->index('shipment_id');
        });

        Schema::table('packages', function (Blueprint $table) {
            $table->index('fm_bag_id');
            $table->index('lm_bag_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bags', function (Blueprint $table) {
            $table->dropIndex(['shipment_id']);
        });

        Schema::table('packages', function (Blueprint $table) {
            $table->dropIndex(['fm_bag_id']);
            $table->dropIndex(['lm_bag_id']);
        });
    }
};
