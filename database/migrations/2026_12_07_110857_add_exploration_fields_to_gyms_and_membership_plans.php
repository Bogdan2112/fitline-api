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
        Schema::table('gyms', function (Blueprint $table): void {
            $table->string('area')->nullable()->index();
            $table->json('facilities')->nullable();
        });
        Schema::table('membership_plans', function (Blueprint $table): void {
            $table->string('category')->nullable()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('membership_plans', function (Blueprint $table): void {
            $table->dropIndex(['category']);
            $table->dropColumn('category');
        });
        Schema::table('gyms', function (Blueprint $table): void {
            $table->dropIndex(['area']);
            $table->dropColumn(['area', 'facilities']);
        });
    }
};
