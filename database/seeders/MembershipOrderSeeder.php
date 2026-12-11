<?php

namespace Database\Seeders;

use App\Models\MembershipPlan;
use App\Models\User;
use App\Services\MembershipOrderService;
use Illuminate\Database\Seeder;

class MembershipOrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
        $user = User::query()->where('email', 'member@fitline.example')->firstOrFail();
        $plan = MembershipPlan::query()->active()->where('gym_id', config('services.test_payments.gym_id'))->firstOrFail();
        app(MembershipOrderService::class)->create($user, $plan);
    }
}
