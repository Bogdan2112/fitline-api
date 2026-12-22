<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\Gym;
use App\Services\Crm\Access;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CatalogController extends Controller
{
    public function store(Request $request, Gym $gym): RedirectResponse
    {
        $data = $request->validate(['kind' => 'required|in:plan,product', 'name' => 'required|string|max:120',
            'price' => ['required', 'regex:/^\d{1,7}([.,]\d{1,2})?$/', 'not_regex:/^[0.,]+$/']]);
        [$whole,$fraction] = array_pad(explode('.', str_replace(',', '.', $data['price'])), 2, '');
        $item = ['name' => $data['name'], 'price_amount' => (int) $whole * 100 + (int) str_pad($fraction, 2, '0')];
        if ($data['kind'] === 'plan') {
            $plan = $request->validate(['duration_days' => 'required|integer|min:1|max:3650', 'allowed_days' => 'required|array|list|min:1|max:7',
                'allowed_days.*' => 'integer|distinct|between:1,7', 'access_ends_at' => 'nullable|date_format:H:i',
                'category' => 'required|in:full_access,part_time,weekend', 'description' => 'nullable|string|max:1500']);
            $plan['allowed_days'] = array_map('intval', $plan['allowed_days']);
            $id = $gym->membershipPlans()->create($item + $plan + ['currency' => 'MDL', 'is_active' => true])->id;
        } else {
            $id = DB::table('crm_products')->insertGetId(['gym_id' => $gym->id] + $item);
        }
        Access::log($request->user(), $gym, 'Articol creat', [$data['kind'] => $id] + $item);

        return back()->with('status', 'Articol adăugat în catalog.');
    }

    public function toggle(Request $request, Gym $gym, string $kind, int $id): RedirectResponse
    {
        $request->validate(['active' => 'required|boolean']);
        $query = DB::table($kind === 'plan' ? 'membership_plans' : 'crm_products')->where(['gym_id' => $gym->id, 'id' => $id]);
        abort_unless($query->exists(), 404);
        $query->update(['is_active' => $request->boolean('active')]);
        Access::log($request->user(), $gym, 'Stare articol', [$kind => $id, 'active' => $request->boolean('active')]);

        return back()->with('status', 'Catalog actualizat.');
    }
}
