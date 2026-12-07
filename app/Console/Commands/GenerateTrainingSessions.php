<?php

namespace App\Console\Commands;

use App\Models\Gym;
use App\Services\TrainingScheduleService;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use RuntimeException;
use Throwable;

#[Signature('training-sessions:generate')]
#[Description('Generate due weekly training sessions in each gym timezone')]
class GenerateTrainingSessions extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(TrainingScheduleService $service): int
    {
        $now = CarbonImmutable::now('UTC');
        $createdCount = 0;
        $failedCount = 0;

        foreach (Gym::active()->whereHas('trainingSchedules')->lazyById() as $gym) {
            try {
                $localNow = $now->setTimezone($gym->timezone);
                $weekStart = $localNow->startOfWeek(CarbonInterface::MONDAY);
                $createdCount += $service->generateForWeek($gym, $weekStart);

                if ($localNow->dayOfWeekIso >= CarbonInterface::FRIDAY) {
                    $createdCount += $service->generateForWeek($gym, $weekStart->addWeek());
                }
            } catch (Throwable $exception) {
                report(new RuntimeException("Generarea ședințelor a eșuat pentru sala {$gym->id}.", 0, $exception));
                $failedCount++;
                $this->error("Generarea a eșuat pentru sala {$gym->id}. Verifică jurnalul aplicației.");
            }
        }

        $this->info("Ședințe noi create: {$createdCount}. Săli cu erori: {$failedCount}.");

        return $failedCount === 0 ? self::SUCCESS : self::FAILURE;
    }
}
