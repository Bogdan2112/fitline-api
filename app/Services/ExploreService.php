<?php

namespace App\Services;

use App\Models\Gym;
use App\Models\MembershipPlan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * @phpstan-type Filters array{q?: ?string, areas?: list<string>, facilities?: list<string>, gym_ids?: list<int>, categories?: list<string>, duration_days?: int, min_price?: ?float, max_price?: ?float, access?: list<string>, group_classes?: bool, currency?: string, sort?: string, page?: int, per_page?: int}
 */
class ExploreService
{
    /** @param Filters $filters
     * @return LengthAwarePaginator<int, Gym>
     */
    public function gyms(array $filters, int $perPage, int $page): LengthAwarePaginator
    {
        $gyms = $this->matchingGyms($filters);

        $lowestPrice = MembershipPlan::query()->selectRaw('MIN(price_amount * 30.0 / duration_days)')->whereColumn('gym_id', 'gyms.id');
        $this->filterPlans($lowestPrice, $filters);
        $gyms->select('gyms.*')->selectSub($lowestPrice, 'lowest_price')
            ->with(['photos', 'openingHours', 'membershipPlans' => function (HasMany $query) use ($filters): void {
                $query->where('is_active', true)->where('currency', $filters['currency'] ?? 'MDL')->where('duration_days', '>', 0);
            }]);
        $sort = $filters['sort'] ?? 'name';
        if ($sort !== 'name') {
            $gyms->orderByRaw('CASE WHEN lowest_price IS NULL THEN 1 ELSE 0 END')->orderBy('lowest_price', $sort === 'price_desc' ? 'desc' : 'asc');
        }

        return $gyms->orderBy('name')->orderBy('id')->paginate($perPage, ['*'], 'page', $page)->appends($filters);
    }

    /** @param Filters $filters
     * @return LengthAwarePaginator<int, MembershipPlan>
     */
    public function plans(array $filters, int $perPage, int $page): LengthAwarePaginator
    {
        $plans = $this->matchingPlans($filters);
        $plans->with(['gym.photos', 'gym.openingHours', 'gym' => function (BelongsTo $query) use ($filters): void {
            $query->withCount(['membershipPlans as active_plans_count' => fn (Builder $plans): Builder => $plans->active()->where('currency', $filters['currency'] ?? 'MDL')]);
        }]);
        $sort = $filters['sort'] ?? 'price_asc';
        if ($sort !== 'name') {
            $plans->orderByRaw('price_amount * 30.0 / duration_days '.($sort === 'price_desc' ? 'DESC' : 'ASC'));
        }

        return $plans->orderBy('name')->orderBy('id')->paginate($perPage, ['*'], 'page', $page)->appends($filters);
    }

    /** @param Filters $filters
     * @return Collection<int, Gym>
     */
    public function locations(array $filters, string $mode): Collection
    {
        $gyms = $mode === 'plans'
            ? Gym::query()->whereIn('gyms.id', $this->matchingPlans($filters)->select('gym_id'))
            : $this->matchingGyms($filters);

        return $gyms->whereNotNull('latitude')->whereNotNull('longitude')
            ->select(['id', 'name', 'city', 'address', 'timezone', 'facilities', 'latitude', 'longitude'])
            ->with(['photos', 'openingHours'])
            ->withCount(['membershipPlans as plans_count' => function (Builder $plans) use ($filters, $mode): void {
                if ($mode === 'plans') {
                    $plans->whereIn('membership_plans.id', $this->matchingPlans($filters)->select('membership_plans.id'));
                } else {
                    $plans->active()->where('currency', $filters['currency'] ?? 'MDL')->where('duration_days', '>', 0);
                }
            }])
            ->orderBy('name')->orderBy('id')->get();
    }

    /** @return array{gyms: array<int, array{id: int, name: string, city: string, area: ?string}>, areas: list<string>, facilities: list<string>} */
    public function options(): array
    {
        $gyms = Gym::active()->orderBy('name')->get(['id', 'name', 'city', 'area', 'facilities']);

        return [
            'gyms' => $gyms->map(fn (Gym $gym): array => $gym->only(['id', 'name', 'city', 'area']))->all(),
            'areas' => $gyms->pluck('area')->filter()->unique()->sort()->values()->all(),
            'facilities' => $gyms->flatMap(fn (Gym $gym): array => $gym->facilities ?? [])->unique()->sort()->values()->all(),
        ];
    }

    /** @param Filters $filters
     * @return Builder<Gym>
     */
    private function matchingGyms(array $filters): Builder
    {
        $gyms = Gym::query();
        $this->filterGyms($gyms, $filters);
        if (! empty($filters['q'])) {
            $term = '%'.trim($filters['q']).'%';
            $gyms->where(function (Builder $query) use ($term): void {
                $this->searchGym($query, $term);
                $query->orWhereHas('membershipPlans', fn (Builder $plans): Builder => $plans->active()->where('name', 'like', $term));
            });
        }
        if (array_filter(array_intersect_key($filters, array_flip(['categories', 'duration_days', 'min_price', 'max_price', 'access'])), fn (mixed $value): bool => $value !== null && $value !== [] && $value !== '')) {
            $gyms->whereHas('membershipPlans', function (Builder $query) use ($filters): void {
                $this->filterPlans($query, $filters);
            });
        }

        return $gyms;
    }

    /** @param Filters $filters
     * @return Builder<MembershipPlan>
     */
    private function matchingPlans(array $filters): Builder
    {
        $plans = MembershipPlan::query();
        $this->filterPlans($plans, $filters);
        $plans->whereHas('gym', fn (Builder $gym) => $this->filterGyms($gym, $filters));
        if (! empty($filters['q'])) {
            $term = '%'.trim($filters['q']).'%';
            $plans->where(function (Builder $query) use ($term): void {
                $query->where('name', 'like', $term)->orWhereHas('gym', function (Builder $gym) use ($term): void {
                    $this->searchGym($gym, $term);
                });
            });
        }

        return $plans;
    }

    /** @param Filters $filters */
    private function filterGyms(Builder $query, array $filters): void
    {
        $query->active();
        if (! empty($filters['areas'])) {
            $query->whereIn('area', $filters['areas']);
        }
        if (! empty($filters['gym_ids'])) {
            $query->whereIn('id', $filters['gym_ids']);
        }
        foreach ($filters['facilities'] ?? [] as $facility) {
            $query->whereJsonContains('facilities', $facility);
        }
        if (! empty($filters['group_classes'])) {
            $query->where(function (Builder $classes): void {
                $classes->whereHas('trainingSessions', fn (Builder $sessions): Builder => $sessions->whereNull('cancelled_at')->where('ends_at', '>', now()))
                    ->orWhereHas('trainingSchedules', fn (Builder $schedules): Builder => $schedules->where('is_active', true));
            });
        }
    }

    private function searchGym(Builder $query, string $term): void
    {
        $query->where('name', 'like', $term)->orWhere('city', 'like', $term)->orWhere('area', 'like', $term)->orWhere('address', 'like', $term);
    }

    /** @param Filters $filters */
    private function filterPlans(Builder $query, array $filters): void
    {
        $query->active()->where('currency', $filters['currency'] ?? 'MDL')->where('duration_days', '>', 0);
        if (! empty($filters['categories'])) {
            $query->whereIn('category', $filters['categories']);
        }
        if (! empty($filters['duration_days'])) {
            $query->where('duration_days', $filters['duration_days']);
        }
        if (isset($filters['min_price'])) {
            $query->whereRaw('price_amount * 30.0 / duration_days >= ?', [$filters['min_price'] * 100]);
        }
        if (isset($filters['max_price'])) {
            $query->whereRaw('price_amount * 30.0 / duration_days <= ?', [$filters['max_price'] * 100]);
        }
        if (! empty($filters['access'])) {
            $windows = ['morning' => ['06:00:00', '12:00:00'], 'daytime' => ['12:00:00', '17:00:00'], 'evening' => ['17:00:00', '22:00:00'], 'nonstop' => ['00:00:00', '23:59:00']];
            $query->where(function (Builder $periods) use ($filters, $windows): void {
                foreach ($filters['access'] as $period) {
                    [$start, $end] = $windows[$period];
                    $periods->orWhere(function (Builder $plan) use ($period, $start, $end): void {
                        $plan->where(fn (Builder $cutoff): Builder => $cutoff->whereNull('access_ends_at')->orWhere('access_ends_at', '>=', $end));
                        if ($period === 'nonstop') {
                            foreach (range(1, 7) as $day) {
                                $plan->whereJsonContains('allowed_days', $day)->whereHas('gym.openingHours', fn (Builder $hours): Builder => $hours->where('day_of_week', $day)->where('opens_at', '<=', $start)->where('closes_at', '>=', $end));
                            }
                        } else {
                            $plan->where(function (Builder $days) use ($start, $end): void {
                                foreach (range(1, 7) as $day) {
                                    $days->orWhere(fn (Builder $matching): Builder => $matching->whereJsonContains('allowed_days', $day)->whereHas('gym.openingHours', fn (Builder $hours): Builder => $hours->where('day_of_week', $day)->where('opens_at', '<=', $start)->where('closes_at', '>=', $end)));
                                }
                            });
                        }
                    });
                }
            });
        }
    }
}
