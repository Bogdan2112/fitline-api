<?php

namespace App\Services\Crm;

use App\Models\Gym;
use App\Models\GymVisit;
use App\Models\Membership;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class Dashboard
{
    /** @return array<string,mixed> */
    public function page(Gym $gym, string $page, Request $request): array
    {
        $now = CarbonImmutable::now('UTC');
        $sales = DB::table('crm_sales')->where('gym_id', $gym->id);
        $contracts = Membership::whereHas('membershipPlan', fn (Builder $plan) => $plan->where('gym_id', $gym->id));
        $visits = GymVisit::whereBelongsTo($gym);
        $plans = $gym->membershipPlans()->orderByDesc('id');
        $products = DB::table('crm_products')->where('gym_id', $gym->id)->orderByDesc('id');
        $term = mb_substr($request->string('q')->trim()->toString(), 0, 100);

        return match ($page) {
            'stats' => $this->statistics($gym, $now, $request->integer('days', 7), $request),
            'desk' => [
                'plans' => $plans->active()->where('currency', 'MDL')->get(),
                'products' => $products->where('is_active', true)->get(),
                'sales' => $sales->where('cashier_id', $request->user()->id)->orderByDesc('id')->limit(10)->get(),
            ],
            'contracts' => [
                'contracts' => $contracts->with('user:id,name,email')->when($term, fn ($query) => $query->whereHas('user',
                    fn ($user) => $user->where(fn ($fields) => $fields->whereLike('name', "%$term%")->orWhereLike('email', "%$term%"))))
                    ->orderByDesc('id')->simplePaginate(20)->withQueryString(), 'term' => $term, 'now' => $now,
            ],
            'reception' => [
                'present' => (clone $visits)->presentAt($now)->count(),
                'visits' => $visits->with('user:id,name,email')->addSelect(['has_photo' => DB::table('crm_photos')->selectRaw('1')
                    ->whereColumn('gym_id', 'gym_visits.gym_id')->whereColumn('user_id', 'gym_visits.user_id')])
                    ->when(! $request->boolean('history'), fn ($query) => $query->presentAt($now))
                    ->orderByDesc('checked_in_at')->orderByDesc('id')->simplePaginate(20)->withQueryString(),
                'now' => $now,
            ],
            'schedule' => app(TrainerSchedule::class)->calendar($gym, $request),
            'team' => ['team' => DB::table('crm_staff')->join('users', 'users.id', '=', 'crm_staff.user_id')->where('gym_id', $gym->id)
                ->orderBy('users.name')->get(['user_id', 'name', 'email', 'role', 'permissions', 'trainer_id', 'working_hours']),
                'profiles' => $gym->trainers()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
                'gymHours' => $gym->openingHours->keyBy('day_of_week')],
            'catalog' => ['plans' => $plans->get(), 'products' => $products->get()],
            'settings' => ['hours' => $gym->openingHours->keyBy('day_of_week')],
            'audit' => ['events' => DB::table('crm_events')->join('users', 'users.id', '=', 'actor_id')->where('gym_id', $gym->id)
                ->select('crm_events.*', 'users.name')->orderByDesc('crm_events.id')->simplePaginate(25)],
        };
    }

    /** @return array<string,mixed> */
    private function statistics(Gym $gym, CarbonImmutable $now, int $days, Request $request): array
    {
        $days = in_array($days, [1, 7, 30], true) ? $days : 7;
        $start = $now->setTimezone($gym->timezone)->startOfDay()->subDays($days - 1);
        $sales = DB::table('crm_sales')->where('gym_id', $gym->id)->whereBetween('sold_at', [$start->utc(), $now]);
        $totals = (clone $sales)->selectRaw("COUNT(*) AS receipts, SUM(amount) AS revenue, SUM(CASE WHEN payment = 'card' THEN amount ELSE 0 END) AS cards")->first();
        $visits = GymVisit::whereBelongsTo($gym);
        $inside = (clone $visits)->presentAt($now)->count();
        $entries = $visits->whereBetween('checked_in_at', [$start->utc(), $now])->count();
        $active = Membership::whereHas('membershipPlan', fn ($plan) => $plan->where('gym_id', $gym->id))
            ->where('starts_at', '<=', $now)->where('ends_at', '>', $now)->whereNull('cancelled_at')->where('is_demo', false);
        $members = (clone $active)->distinct()->count('user_id');
        $expiring = (clone $active)->where('ends_at', '<=', $now->addWeek())->count();
        $section = $request->query('section', 'summary');
        abort_unless(in_array($section, ['summary', 'visits', 'revenue', 'plans'], true), 404);
        $analytics = [];
        if ($section === 'visits') {
            $heat = array_fill(1, 7, array_fill(0, 24, 0));
            $hourTotals = array_fill(0, 24, 0);
            foreach ((clone $visits)->select(['id', 'checked_in_at'])->lazyById() as $visit) {
                $arrival = $visit->checked_in_at->setTimezone($gym->timezone);
                $heat[$arrival->dayOfWeekIso][$arrival->hour]++;
                $hourTotals[$arrival->hour]++;
            }
            $nonEmpty = array_keys(array_filter($hourTotals));
            $columns = range(min(7, ...($nonEmpty ?: [7])), max(22, ...($nonEmpty ?: [22])));
            $maxCell = max(1, ...array_map('max', $heat));
            arsort($hourTotals);
            $peaks = array_slice(array_filter($hourTotals), 0, 3, true);
            $recent = in_array('reception', $request->attributes->get('access')->permissions, true)
                ? $visits->with('user:id,name')->orderByDesc('checked_in_at')->limit(8)->get() : null;
            $analytics = compact('heat', 'columns', 'maxCell', 'peaks', 'recent', 'now');
        }
        if ($section === 'plans') {
            $analytics['breakdown'] = $active->selectRaw('plan_name, COUNT(*) AS total')->groupBy('plan_name')->orderByDesc('total')->get();
        }

        $buckets = [];
        $bindings = [];
        $labels = [];
        for ($i = 0; $i < $days; $i++) {
            $date = $start->addDays($i);
            $labels[] = $date->format('d.m');
            $buckets[] = "SUM(CASE WHEN sold_at >= ? AND sold_at < ? THEN amount ELSE 0 END) AS day_$i";
            array_push($bindings, $date->utc(), $date->addDay()->utc());
        }
        $values = array_values((array) (clone $sales)->selectRaw(implode(',', $buckets), $bindings)->first());
        $history = $sales->join('users', 'cashier_id', '=', 'users.id')->select('crm_sales.*', 'users.name')
            ->orderByDesc('crm_sales.id')->simplePaginate(12)->withQueryString();

        return compact('totals', 'days', 'labels', 'values', 'members', 'entries', 'inside', 'expiring', 'history', 'section', 'start') + $analytics;
    }
}
