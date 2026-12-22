<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gyms', function (Blueprint $table): void {
            $table->boolean('requires_photo')->default(false);
        });

        Schema::create('crm_staff', function (Blueprint $table): void {
            $table->foreignId('gym_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 24);
            $table->json('permissions');
            $table->primary(['gym_id', 'user_id']);
            $table->index('user_id');
        });

        Schema::create('crm_photos', function (Blueprint $table): void {
            $table->foreignId('gym_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->mediumText('encrypted_image');
            $table->timestamp('created_at');
            $table->primary(['gym_id', 'user_id']);
        });

        Schema::create('crm_products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gym_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->unsignedInteger('price_amount');
            $table->boolean('is_active')->default(true);
        });

        Schema::create('crm_sales', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gym_id')->constrained()->restrictOnDelete();
            $table->foreignId('cashier_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('membership_id')->nullable()->unique()->constrained()->restrictOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('crm_products')->restrictOnDelete();
            $table->string('item');
            $table->unsignedInteger('amount');
            $table->string('payment', 12);
            $table->uuid('receipt');
            $table->dateTime('sold_at');
            $table->unique(['gym_id', 'receipt']);
            $table->index(['gym_id', 'sold_at']);
        });

        Schema::create('crm_events', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gym_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('actor_id')->constrained('users')->restrictOnDelete();
            $table->string('action');
            $table->json('details');
            $table->dateTime('created_at');
            $table->index(['gym_id', 'id']);
        });

        Schema::table('gym_visits', function (Blueprint $table): void {
            $table->index(['gym_id', 'checked_in_at']);
        });
    }

    public function down(): void
    {
        Schema::table('gym_visits', function (Blueprint $table): void {
            $table->dropIndex(['gym_id', 'checked_in_at']);
        });
        foreach (['crm_events', 'crm_sales', 'crm_products', 'crm_photos', 'crm_staff'] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::table('gyms', function (Blueprint $table): void {
            $table->dropColumn('requires_photo');
        });
    }
};
