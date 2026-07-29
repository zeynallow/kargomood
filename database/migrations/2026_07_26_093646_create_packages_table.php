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
        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_number')->unique();
            $table->string('ref_tracking_number_1')->nullable();
            $table->string('ref_tracking_number_2')->nullable();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('delivery_type');
            $table->foreignId('pudo_id')->nullable()->constrained('pudos')->nullOnDelete();
            $table->string('pudo_shelf')->nullable();
            $table->string('status');
            $table->foreignId('origin_warehouse_id')->constrained('warehouses');
            $table->foreignId('destination_warehouse_id')->constrained('warehouses');
            $table->unsignedInteger('quantity')->default(1);
            $table->string('type');
            $table->decimal('price', 12, 2);
            $table->string('currency');
            $table->decimal('shipping_price', 12, 2)->nullable();
            $table->string('shipping_currency')->nullable();
            $table->boolean('is_paid')->default(false);
            $table->decimal('weight', 10, 2)->nullable();
            $table->decimal('height', 10, 2)->nullable();
            $table->decimal('width', 10, 2)->nullable();
            $table->decimal('length', 10, 2)->nullable();
            $table->foreignId('store_id')->nullable()->constrained()->nullOnDelete();
            $table->string('invoice_number')->nullable();
            $table->date('invoice_date')->nullable();
            $table->timestamp('status_updated_at')->nullable();
            $table->foreignId('fm_bag_id')->nullable()->constrained('bags')->nullOnDelete();
            $table->foreignId('lm_bag_id')->nullable()->constrained('bags')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('packages');
    }
};
