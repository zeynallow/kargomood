<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('bags', function (Blueprint $table) {
            $table->string('mile_type')->nullable()->after('warehouse_id');
            $table->string('type')->nullable()->after('mile_type');
            $table->foreignId('pudo_id')->nullable()->after('type')->constrained()->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bags', function (Blueprint $table) {
            $table->dropConstrainedForeignId('pudo_id');
            $table->dropColumn(['mile_type', 'type']);
        });
    }
};
