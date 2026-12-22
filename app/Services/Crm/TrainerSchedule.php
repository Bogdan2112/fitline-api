<?php

namespace App\Services\Crm;

use App\Models\Gym;
use App\Models\Membership;
use App\Models\TrainingSession;
use App\Models\User;
use App\Services\MembershipAccessService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class TrainerSchedule
{
    public const MINUTES = 90;

    public function __construct(private MembershipAccessService $access) {}

    public function assignment(Gym $gym, User $user, Request $request, ?object $existing): array
    {
        $input = $request->validate([
            'trainer_id' => 'nullable|integer|min:1',
            'custom_hours' => 'sometimes|boolean',
            'hours' => 'required_if:custom_hours,1|array:1,2,3,4,5,6,7|size:7',
            'hours.*' => 'array:from,to',
            'hours.*.from' => 'nullable|required_with:hours.*.to|date_format:H:i',
            'hours.*.to' => 'nullable|required_with:hours.*.from|date_format:H:i|after:hours.*.from',
        ]);
        $id = $input['trainer_id'] ?? $existing?->trainer_id;
        if ($id) {
            $profile = $gym->trainers()->where('is_active', true)->findOrFail($id);
        } else {
            if ($gym->trainers()->where('name', $user->name)->exists()) {
                throw ValidationException::withMessages(['trainer_id' => 'Există deja un profil cu acest nume. Selectează profilul din listă.']);
            }
            $profile = $gym->trainers()->create(['name' => $user->name, 'is_active' => true]);
        }
        if (DB::table('crm_staff')->where('trainer_id', $profile->id)->where('user_id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages(['trainer_id' => 'Acest profil este deja legat de un coleg.']);
        }
        $hours = null;
        if ($request->boolean('custom_hours')) {
            $hours = [];
            foreach ($input['hours'] as $day => $interval) {
                if (! empty($interval['from'])) {
                    $hours[$day] = [$interval['from'], $interval['to']];
                }
            }
            if (! $hours) {
                throw ValidationException::withMessages(['hours' => 'Completează programul pentru cel puțin o zi.']);
            }
        }

        return ['trainer_id' => $profile->id, 'working_hours' => $hours === null ? null : json_encode($hours, JSON_THROW_ON_ERROR)];
    }

    public function release(Gym $gym, int $coach): void
    {
        $now = CarbonImmutable::now('UTC');
        DB::table('personal_sessions')->where(['gym_id' => $gym->id, 'coach_id' => $coach])
            ->whereNull('cancelled_at')->where('starts_at', '>', $now)
            ->update(['cancelled_at' => $now, 'updated_at' => $now]);
    }

    private function coaches(Gym $gym): Builder
    {
        return DB::table('crm_staff as staff')->join('trainers as profile', 'profile.id', '=', 'staff.trainer_id')
            ->where('staff.gym_id', $gym->id)->where('profile.gym_id', $gym->id)
            ->where('staff.role', 'trainer')->where('profile.is_active', true)
            ->select('staff.user_id', 'staff.trainer_id', 'staff.working_hours', 'profile.name');
    }

    public function own(Gym $gym, Request $request): object
    {
        abort_unless($request->attributes->get('access')->role === 'trainer', 403);

        return $this->coaches($gym)->where('staff.user_id', $request->user()->id)->firstOrFail();
    }

    private function hours(Gym $gym, object $coach): array
    {
        $work = $coach->working_hours ? json_decode($coach->working_hours, true, flags: JSON_THROW_ON_ERROR) : null;
        $result = [];
        foreach ($gym->openingHours as $day) {
            $key = $day->day_of_week;
            if (! $day->opens_at || ! $day->closes_at || ($work !== null && ! isset($work[$key]))) {
                continue;
            }
            $from = max(substr($day->opens_at, 0, 5), $work[$key][0] ?? '00:00');
            $to = min(substr($day->closes_at, 0, 5), $work[$key][1] ?? '23:59');
            if ($from < $to) {
                $result[$key] = [$from, $to];
            }
        }

        return $result;
    }

    public function calendar(Gym $gym, Request $request): array
    {
        $own = $request->attributes->get('access')->role === 'trainer';
        $coaches = $own ? collect([$this->own($gym, $request)]) : $this->coaches($gym)->orderBy('profile.name')->get();
        $coach = $request->filled('trainer') ? $coaches->firstWhere('trainer_id', $request->integer('trainer')) : $coaches->first();
        abort_if(! $coach && $request->filled('trainer'), 404);
        $today = CarbonImmutable::now($gym->timezone);
        $request->validate(['week' => 'sometimes|date_format:Y-m-d']);
        $week = ($request->filled('week') ? CarbonImmutable::parse($request->input('week'), $gym->timezone) : $today)->startOfWeek(1);
        $events = collect();
        $hours = [];
        if ($coach) {
            $hours = $this->hours($gym, $coach);
            $from = $week->utc();
            $until = $week->addWeek()->utc();
            $classes = $gym->trainingSessions()->where('trainer_id', $coach->trainer_id)->whereNull('cancelled_at')
                ->where('starts_at', '>=', $from)->where('starts_at', '<', $until)->withCount('bookings')->get();
            foreach ($classes as $class) {
                $events->push(['start' => $class->starts_at->setTimezone($gym->timezone), 'end' => $class->ends_at->setTimezone($gym->timezone),
                    'title' => $class->name, 'detail' => $class->bookings_count.' rezervări', 'personal' => null]);
            }
            $personal = $this->sessions($gym, $coach)->where('starts_at', '>=', $from)->where('starts_at', '<', $until)->get();
            $members = DB::table('personal_session_members')->join('users', 'user_id', '=', 'users.id')
                ->whereIn('personal_session_id', $personal->pluck('id'))->orderBy('users.name')
                ->get(['personal_session_id', 'users.name'])->groupBy('personal_session_id');
            foreach ($personal as $item) {
                $events->push(['start' => CarbonImmutable::parse($item->starts_at, 'UTC')->setTimezone($gym->timezone),
                    'end' => CarbonImmutable::parse($item->ends_at, 'UTC')->setTimezone($gym->timezone), 'title' => 'Antrenament personal',
                    'detail' => $members->get($item->id, collect())->pluck('name')->join(', '), 'personal' => $item->id]);
            }
            $events = $events->sortBy('start')->values();
        }

        $suggestions = [];
        if ($own && $gym->is_active) {
            foreach (range(0, 6) as $offset) {
                $day = $week->addDays($offset);
                $shift = $hours[$day->dayOfWeekIso] ?? null;
                if (! $shift || $day->endOfDay() <= $today) {
                    continue;
                }
                $slot = $day->setTimeFromTimeString($shift[0]);
                $close = $day->setTimeFromTimeString($shift[1]);
                while ($slot->addMinutes(self::MINUTES) <= $close) {
                    $end = $slot->addMinutes(self::MINUTES);
                    if ($slot > $today && $slot->offset === $end->offset && ! $events->contains(fn ($event) => $event['start'] < $end && $event['end'] > $slot)) {
                        $suggestions[$day->toDateString()] = $slot->format('H:i');
                        break;
                    }
                    $slot = $slot->addMinutes(15);
                }
            }
        }

        return compact('own', 'coaches', 'coach', 'week', 'events', 'hours', 'today', 'suggestions');
    }

    private function sessions(Gym $gym, object $coach): Builder
    {
        return DB::table('personal_sessions')->where(['gym_id' => $gym->id, 'trainer_id' => $coach->trainer_id, 'coach_id' => $coach->user_id])->whereNull('cancelled_at');
    }

    public function cancel(Gym $gym, object $coach, int $id): void
    {
        $now = CarbonImmutable::now('UTC');
        abort_unless($this->sessions($gym, $coach)->where('id', $id)->where('starts_at', '>', $now)
            ->update(['cancelled_at' => $now, 'updated_at' => $now]), 404);
    }

    public function book(Gym $gym, object $coach, string $date, string $time, array $ids): int
    {
        $start = CarbonImmutable::createFromFormat('!Y-m-d H:i', $date.' '.$time, $gym->timezone);
        $from = $start->utc();
        $until = $from->addMinutes(self::MINUTES);
        $end = $until->setTimezone($gym->timezone);
        $hours = $this->hours($gym, $coach)[$start->dayOfWeekIso] ?? null;
        if (! $gym->is_active || $start->format('Y-m-d H:i') !== $date.' '.$time || ! $start->isFuture() ||
            ! $hours || ! $start->isSameDay($end) || $time < $hours[0] || $end->format('H:i') > $hours[1] ||
            $start->offset !== $end->offset) {
            throw ValidationException::withMessages(['time' => 'Alege 90 de minute în programul de lucru și în orarul sălii, la o dată viitoare.']);
        }

        $people = [...$ids, $coach->user_id];
        // Lock in a stable order even when the same person attends multiple locations.
        $users = User::whereIn('id', $people)->orderBy('id')->lockForUpdate()->get()->keyBy('id');
        if ($users->count() !== count($people)) {
            throw ValidationException::withMessages(['members' => 'Selectează doar membri ai acestei săli.']);
        }
        $contracts = Membership::whereIn('user_id', $ids)->whereHas('membershipPlan', fn ($q) => $q->where('gym_id', $gym->id))
            ->where('starts_at', '<=', $from)->where('ends_at', '>=', $until)->with('membershipPlan.gym')->get()->groupBy('user_id');
        foreach ($ids as $id) {
            if (! $contracts->get($id, collect())->contains(fn (Membership $contract) => $this->access->allowsInterval($users[$id], $contract, $from, $until))) {
                throw ValidationException::withMessages(['members' => 'Fiecare participant trebuie să aibă acces în această sală pe toată durata ședinței.']);
            }
        }
        if (self::busy($people, $from, $until) || $this->classConflict($people, $from, $until)) {
            throw ValidationException::withMessages(['time' => 'Antrenorul sau un participant are deja o programare în acest interval.']);
        }

        $now = CarbonImmutable::now('UTC');
        $id = DB::table('personal_sessions')->insertGetId(['gym_id' => $gym->id, 'trainer_id' => $coach->trainer_id, 'coach_id' => $coach->user_id,
            'starts_at' => $from, 'ends_at' => $until, 'created_at' => $now, 'updated_at' => $now]);
        DB::table('personal_session_members')->insert(array_map(fn ($user) => ['personal_session_id' => $id, 'user_id' => $user], $ids));

        return $id;
    }

    public static function busy(array $ids, CarbonImmutable $from, CarbonImmutable $until): bool
    {
        return DB::table('personal_sessions as s')->join('personal_session_members as m', 'm.personal_session_id', '=', 's.id')
            ->whereNull('s.cancelled_at')->where('s.starts_at', '<', $until)->where('s.ends_at', '>', $from)
            ->where(fn ($q) => $q->whereIn('s.coach_id', $ids)->orWhereIn('m.user_id', $ids))
            ->lockForUpdate()->first(['s.id']) !== null;
    }

    private function classConflict(array $ids, CarbonImmutable $from, CarbonImmutable $until): bool
    {
        $profiles = DB::table('crm_staff')->whereIn('user_id', $ids)->whereNotNull('trainer_id')->pluck('trainer_id');
        $clash = TrainingSession::whereNull('cancelled_at')->where('starts_at', '<', $until)->where('ends_at', '>', $from)
            ->where(fn ($q) => $q->whereIn('trainer_id', $profiles)->orWhereHas('bookings', fn ($b) => $b->whereIn('user_id', $ids)))
            ->lockForUpdate()->first(['id']);
        if ($clash) {
            return true;
        }

        // A future class may still be only a weekly rule until the Friday generation.
        $rules = DB::table('training_schedules as rule')->join('gyms', 'gyms.id', '=', 'rule.gym_id')
            ->whereIn('rule.trainer_id', $profiles)->where('rule.is_active', true)->where('gyms.is_active', true)
            ->get(['rule.*', 'gyms.timezone']);
        foreach ($rules as $rule) {
            $local = $from->setTimezone($rule->timezone);
            foreach ([$local->subDay(), $local, $until->setTimezone($rule->timezone)] as $day) {
                if ($day->dayOfWeekIso !== $rule->day_of_week) {
                    continue;
                }
                $starts = $day->setTimeFromTimeString($rule->starts_at)->utc();
                $week = $day->startOfWeek(1);
                if ($starts < $until && $starts->addMinutes($rule->duration_minutes) > $from &&
                    ! TrainingSession::where('training_schedule_id', $rule->id)->where('starts_at', '>=', $week->utc())
                        ->where('starts_at', '<', $week->addWeek()->utc())->exists()) {
                    return true;
                }
            }
        }

        return false;
    }
}
