<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public $withinTransaction = false;

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $this->alterSessions(function (Blueprint $table): void {
            $table->foreignId('training_schedule_id')->nullable()->constrained()->restrictOnDelete();
            $table->unique(['training_schedule_id', 'starts_at'], 'training_sessions_schedule_start_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $this->alterSessions(function (Blueprint $table): void {
            $table->dropUnique('training_sessions_schedule_start_unique');
            $table->dropConstrainedForeignId('training_schedule_id');
        });
    }

    /**
     * Rebuild SQLite tables atomically while preserving referencing bookings.
     */
    private function alterSessions(Closure $definition): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::withoutForeignKeyConstraints(function () use ($definition): void {
                DB::transaction(function () use ($definition): void {
                    Schema::table('training_sessions', $definition);
                });
            });

            return;
        }

        Schema::table('training_sessions', $definition);
    }
};
