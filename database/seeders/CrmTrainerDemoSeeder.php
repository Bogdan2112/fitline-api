<?php

namespace Database\Seeders;

use App\Models\Gym;
use App\Models\User;
use App\Services\Crm\TrainerSchedule;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CrmTrainerDemoSeeder extends Seeder
{
    public const EMAIL = 'antrenor@puls-demo.example';

    public function run(TrainerSchedule $schedule): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
        $password = Str::random(18);
        $created = DB::transaction(function () use ($schedule, $password): bool {
            $gym = Gym::where('name', 'Puls Centru · Demo')
                ->whereHas('owner', fn ($q) => $q->where('email', CrmDemoSeeder::EMAIL))->lockForUpdate()->firstOrFail();
            if (User::where('email', self::EMAIL)->exists()) {
                return false;
            }
            $user = User::create(['name' => 'Radu Pavel', 'email' => self::EMAIL, 'password' => $password]);
            $profile = $gym->trainers()->create(['name' => $user->name, 'headline' => 'Forță și mobilitate', 'is_active' => true]);
            $coach = ['user_id' => $user->id, 'trainer_id' => $profile->id];
            $hours = array_fill(1, 6, ['08:00', '20:00']);
            $coach['working_hours'] = json_encode($hours, JSON_THROW_ON_ERROR);
            DB::table('crm_staff')->insert($coach + ['gym_id' => $gym->id, 'role' => 'trainer', 'permissions' => '["schedule"]']);
            $today = CarbonImmutable::now($gym->timezone)->startOfDay();
            $members = User::where('email', 'like', '%@puls-demo.example')->whereHas('memberships', fn ($m) => $m
                ->whereNull('cancelled_at')->where('starts_at', '<=', $today->utc())->where('ends_at', '>', $today->addDays(7)->utc())
                ->whereHas('membershipPlan', fn ($plan) => $plan->where('gym_id', $gym->id)))->orderByDesc('id')->limit(8)->pluck('id');
            for ($offset = 0; $offset <= 7; $offset++) {
                $date = $today->addDays($offset);
                if ($date->isSunday()) {
                    continue;
                }
                $at = $date->setTime($date->dayOfWeekIso % 2 ? 9 : 11, 0);
                $gym->trainingSessions()->create(['trainer_id' => $profile->id, 'name' => $offset % 2 ? 'Circuit funcțional' : 'Mobilitate',
                    'description' => 'Clasă de grup cu Radu Pavel, în sala demonstrativă Puls Centru.',
                    'starts_at' => $at->utc(), 'ends_at' => $at->addHour()->utc(), 'capacity' => 12]);
                if ($date->setTime(16, 0)->isFuture() && $members->isNotEmpty()) {
                    $schedule->book($gym, (object) $coach, $date->toDateString(), '16:00', [$members[$offset % $members->count()]]);
                }
            }

            return true;
        });
        $this->command?->line($created ? $password : 'Contul demonstrativ există deja.');
    }
}
