<?php

namespace App\Http\Resources;

use App\Models\Workout;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JournalWeekResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $start = CarbonImmutable::parse($this->created_at, 'UTC')->setTimezone('Europe/Chisinau')->startOfWeek(CarbonInterface::MONDAY);
        $currentStart = CarbonImmutable::now('Europe/Chisinau')->startOfWeek(CarbonInterface::MONDAY);
        $days = array_values(array_filter(range(1, 7), fn (int $day): bool => (bool) $this->resource->getAttribute('day_'.$day)));

        return [
            'id' => $this->id, 'name' => $this->name,
            'starts_on' => $start->toDateString(), 'ends_on' => $start->addDays(6)->toDateString(),
            'workouts_count' => $this->workouts_count,
            'duration_seconds' => $this->workouts_sum_duration_seconds === null ? null : (int) $this->workouts_sum_duration_seconds,
            'active_days' => $days, 'is_current' => $start->equalTo($currentStart),
            'workouts' => $this->workouts->map(fn (Workout $workout): array => [
                'id' => $workout->id, 'name' => $workout->name, 'created_at' => $workout->created_at,
                'duration_seconds' => $workout->duration_seconds, 'exercises_count' => $workout->exercises_count,
            ]),
        ];
    }
}
