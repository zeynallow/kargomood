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
        Schema::create('package_customs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->string('tracking_number')->nullable();
            $table->string('reg_number')->nullable();
            $table->string('awb_number')->nullable();
            $table->text('goods')->nullable();
            $table->timestamp('carrier_declared_at')->nullable();
            $table->timestamp('user_declared_at')->nullable();
            $table->timestamp('boxed_at')->nullable();
            $table->timestamp('depeshed_at')->nullable();
            $table->timestamp('user_deleted_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('package_customs');
    }
};
