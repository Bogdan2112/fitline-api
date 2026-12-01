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
        Schema::create('training_schedules', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gym_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->text('description');
            $table->unsignedTinyInteger('day_of_week');
            $table->time('starts_at');
            $table->unsignedSmallInteger('duration_minutes');
            $table->unsignedSmallInteger('capacity')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['gym_id', 'is_active', 'day_of_week']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('training_schedules');
    }
};
