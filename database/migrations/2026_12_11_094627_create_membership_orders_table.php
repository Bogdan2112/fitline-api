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
        Schema::create('membership_orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->foreignId('membership_plan_id')->constrained()->restrictOnDelete();
            $table->foreignId('membership_id')->nullable()->unique()->constrained()->restrictOnDelete();
            $table->string('status')->default('pending');
            $table->string('plan_name');
            $table->unsignedInteger('price_amount');
            $table->char('currency', 3);
            $table->unsignedSmallInteger('duration_days');
            $table->json('allowed_days');
            $table->time('access_ends_at')->nullable();
            $table->boolean('is_test')->default(true);
            $table->dateTime('completed_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('membership_orders');
    }
};
