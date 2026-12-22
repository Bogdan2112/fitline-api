<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('crm_staff', function (Blueprint $table): void {
            $table->foreignId('trainer_id')->nullable()->unique()->constrained()->restrictOnDelete();
            $table->json('working_hours')->nullable();
        });

        Schema::create('personal_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gym_id')->constrained()->restrictOnDelete();
            $table->foreignId('trainer_id')->constrained()->restrictOnDelete();
            $table->foreignId('coach_id')->constrained('users')->restrictOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->dateTime('cancelled_at')->nullable();
            $table->timestamps();
            $table->index(['coach_id', 'starts_at']);
            $table->index(['gym_id', 'trainer_id', 'starts_at']);
        });

        Schema::create('personal_session_members', function (Blueprint $table): void {
            $table->foreignId('personal_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->primary(['personal_session_id', 'user_id']);
            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personal_session_members');
        Schema::dropIfExists('personal_sessions');
        Schema::table('crm_staff', function (Blueprint $table): void {
            $table->dropForeign(['trainer_id']);
            $table->dropUnique(['trainer_id']);
            $table->dropColumn(['trainer_id', 'working_hours']);
        });
    }
};
