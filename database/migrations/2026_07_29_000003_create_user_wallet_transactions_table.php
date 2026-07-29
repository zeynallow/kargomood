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
        Schema::create('user_wallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_wallet_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->string('currency');
            $table->decimal('balance', 12, 2);
            $table->string('ref_number')->nullable();
            $table->string('type');
            $table->string('status');
            $table->string('action');
            $table->string('source');
            $table->timestamp('paid_at')->nullable();
            $table->nullableMorphs('payable');
            $table->foreignId('staff_id')->nullable()->constrained('staff')->nullOnDelete();
            $table->boolean('is_refunded')->default(false);
            $table->foreignId('ref_id')->nullable()->constrained('user_wallet_transactions')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_wallet_transactions');
    }
};
