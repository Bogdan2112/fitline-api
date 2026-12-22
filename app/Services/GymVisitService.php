<?php

namespace App\Services;

use App\Models\Gym;
use App\Models\GymVisit;
use App\Models\Membership;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GymVisitService
{
    private const REFERENCE_CAPACITY = 30;

    public function __construct(private MembershipAccessService $membershipAccess) {}

    /** @return array{count: int, is_inside: bool, percentage: int} */
    public function occupancy(User $user, Gym $gym): array
    {
        $occupancy = GymVisit::query()
            ->whereBelongsTo($gym)
            ->presentAt(CarbonImmutable::now('UTC'))
            ->selectRaw('COUNT(*) AS member_count, COUNT(CASE WHEN user_id = ? THEN 1 END) AS own_count', [$user->id])
            ->firstOrFail();

        $count = (int) $occupancy->member_count;
        $demoMembers = app()->isLocal() && $gym->owner()
            ->whereIn('name', ['Proprietar Fitline Demo', 'Fitline Hartă Demo'])->exists()
            ? 6 + crc32($gym->name) % 20
            : 0;

        return [
            'count' => $count,
            'is_inside' => (int) $occupancy->own_count > 0,
            'percentage' => (int) min(100, round(($count + $demoMembers) * 100 / self::REFERENCE_CAPACITY)),
        ];
    }

    public function checkIn(User $user, Gym $gym): void
    {
        DB::transaction(function () use ($user, $gym): void {
            User::query()->lockForUpdate()->findOrFail($user->id);
            $now = CarbonImmutable::now('UTC');
            $current = GymVisit::query()->whereBelongsTo($user)->presentAt($now)->first();

            if ($current !== null) {
                if ($current->gym_id !== $gym->id) {
                    throw ValidationException::withMessages(['visit' => 'Ai deja o vizită activă în altă sală.']);
                }

                return;
            }

            $expiresAt = $user->memberships()
                ->whereHas('membershipPlan', fn (Builder $plan): Builder => $plan->where('gym_id', $gym->id))
                ->with('membershipPlan.gym')
                ->get()
                ->map(fn (Membership $membership): ?CarbonImmutable => $this->membershipAccess->accessEndsAt($user, $membership, $now))
                ->max();

            if ($expiresAt === null) {
                throw ValidationException::withMessages(['visit' => 'Abonamentul nu permite accesul în această sală la ora actuală.']);
            }

            if ($gym->requires_photo && ! DB::table('crm_photos')->where(['gym_id' => $gym->id, 'user_id' => $user->id])->exists()) {
                throw ValidationException::withMessages(['visit' => 'La prima intrare, mergi la recepție pentru fotografia de identificare.']);
            }

            GymVisit::query()->create([
                'gym_id' => $gym->id,
                'user_id' => $user->id,
                'checked_in_at' => $now,
                'expires_at' => $expiresAt,
            ]);
        }, 3);
    }

    public function checkOut(User $user, Gym $gym): void
    {
        DB::transaction(function () use ($user, $gym): void {
            User::query()->lockForUpdate()->findOrFail($user->id);
            $now = CarbonImmutable::now('UTC');

            GymVisit::query()->whereBelongsTo($user)->whereBelongsTo($gym)
                ->presentAt($now)->update(['checked_out_at' => $now]);
        }, 3);
    }
}
