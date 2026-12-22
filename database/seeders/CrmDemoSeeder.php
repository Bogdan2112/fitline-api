<?php

namespace Database\Seeders;

use App\Models\Gym;
use App\Models\Membership;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\Checkout;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class CrmDemoSeeder extends Seeder
{
    public const EMAIL = 'demo@fitline.example';

    public function run(Checkout $checkout): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
        if (User::where('email', self::EMAIL)->exists()) {
            $this->command?->warn('Contul există deja. Datele au rămas neschimbate.');

            return;
        }

        $password = Str::random(18);
        DB::transaction(function () use ($checkout, $password): void {
            $owner = User::create(['name' => 'Alex Rusu', 'email' => self::EMAIL, 'password' => $password]);
            $owner->assignRole(Role::findOrCreate(Access::OWNER, 'web'));
            $gym = $owner->ownedGyms()->create([
                'name' => 'Puls Centru · Demo', 'city' => 'Chișinău', 'area' => 'Centru',
                'address' => 'Str. Exemplu 12', 'timezone' => 'Europe/Chisinau', 'is_active' => true,
                'description' => 'Sală demonstrativă pentru testarea CRM-ului Fitline.',
                'facilities' => ['Fitness', 'Cardio', 'Saună'],
            ]);
            foreach (range(1, 7) as $day) {
                $gym->openingHours()->create(['day_of_week' => $day, 'opens_at' => '00:00', 'closes_at' => '23:59:59']);
            }

            $unavailablePassword = Hash::make(Str::random(64));
            $staff = $this->team($gym, $unavailablePassword);
            $this->sales($gym, $checkout, [$staff[2], $owner, $staff[3], $staff[1]], $unavailablePassword);
            $this->visits($gym, $staff[1]);
        });

        $this->command?->line($password);
    }

    /** @return list<User> */
    private function team(Gym $gym, string $password): array
    {
        $team = [];
        foreach ([
            ['Elena Cojocaru', 'lead', Access::DEFAULTS['lead']],
            ['Victor Lupu', 'manager', Access::DEFAULTS['manager']],
            ['Diana Rotaru', 'staff', ['reception', 'desk']],
            ['Mihai Grosu', 'staff', ['desk', 'contracts']],
            ['Ana Ciobanu', 'staff', ['reception']],
        ] as $index => [$name,$role,$permissions]) {
            $person = User::create(['name' => $name, 'email' => "echipa$index@puls-demo.example", 'password' => $password]);
            DB::table('crm_staff')->insert([
                'gym_id' => $gym->id, 'user_id' => $person->id, 'role' => $role, 'permissions' => json_encode($permissions, JSON_THROW_ON_ERROR),
            ]);
            $team[] = $person;
        }

        return $team;
    }

    /** @param list<User> $cashiers */
    private function sales(Gym $gym, Checkout $checkout, array $cashiers, string $password): void
    {
        $plans = [];
        foreach ([['Acces complet', 30, 650], ['Trimestrial', 90, 1650], ['Start · 14 zile', 14, 360], ['Săptămânal', 7, 210]] as [$name,$duration,$price]) {
            $plans[] = $gym->membershipPlans()->create([
                'name' => $name, 'duration_days' => $duration, 'price_amount' => $price * 100,
                'allowed_days' => range(1, 7), 'currency' => 'MDL', 'category' => 'full_access', 'is_active' => true,
            ])->id;
        }
        $products = [];
        foreach (['Apă plată 0,5 L' => 15, 'Shake proteic' => 65, 'Prosop' => 95, 'Baton proteic' => 42, 'Băutură izotonică' => 35] as $name => $price) {
            $products[] = DB::table('crm_products')->insertGetId(['gym_id' => $gym->id, 'name' => $name, 'price_amount' => $price * 100]);
        }

        $names = ['Irina', 'Andrei', 'Livia', 'Matei', 'Nadia', 'Dan', 'Violeta', 'Sergiu', 'Sofia', 'Radu', 'Maria', 'Ion'];
        $surnames = ['Popa', 'Balan', 'Munteanu', 'Ceban', 'Moraru'];
        $now = CarbonImmutable::now($gym->timezone);
        for ($day = 0; $day < 30; $day++) {
            $date = $now->subDays(29 - $day)->startOfDay();
            $count = 5 + ($day * 5) % 7;
            $minutes = min(21 * 60, (int) $date->diffInMinutes($now));
            $opening = min(7 * 60, intdiv($minutes, 2));

            for ($i = 0; $i < $count; $i++) {
                $at = $date->addMinutes($opening + intdiv(($minutes - $opening) * ($i + 1), $count + 1));
                $data = ['receipt' => (string) Str::uuid(), 'payment' => ($day + $i) % 3 === 0 ? 'cash' : 'card'];
                if ($i === 1 || $i === $count - 2) {
                    $index = 2 * $day + (int) ($i !== 1);
                    $member = User::create([
                        'name' => $names[$index % 12].' '.$surnames[intdiv($index, 12)],
                        'email' => "membru$index@puls-demo.example", 'password' => $password,
                    ]);
                    $data += ['kind' => 'plan', 'id' => $plans[$i === 1 ? 0 : [1, 3, 0, 2, 1, 2, 0][$day % 7]], 'email' => $member->email];
                } else {
                    $data += ['kind' => 'product', 'id' => $products[($day + $i) % 5]];
                }
                $cashier = $cashiers[($day + $i) % count($cashiers)];
                CarbonImmutable::withTestNow($at->utc(), fn (): int => $checkout->record($gym, $cashier, $data));
            }
        }
    }

    private function visits(Gym $gym, User $receptionist): void
    {
        $now = CarbonImmutable::now($gym->timezone);
        $contracts = Membership::whereHas('membershipPlan', fn ($plan) => $plan->where('gym_id', $gym->id))->orderBy('id')->get();
        $rows = [];
        $today = 0;
        foreach ($contracts as $index => $contract) {
            $start = $contract->starts_at->setTimezone($gym->timezone);
            $end = $contract->ends_at->setTimezone($gym->timezone);
            if (in_array($index, [22, 50], true)) {
                $end = $start->addDays(2);
                $contract->update(['cancelled_at' => $end->utc()]);
                CarbonImmutable::withTestNow($end->utc(), function () use ($gym, $receptionist, $contract): void {
                    Access::log($receptionist, $gym, 'Contract anulat', ['id' => $contract->id, 'reason' => 'La cererea membrului']);
                });
            }
            for ($date = $start->startOfDay()->addDay(); $date < $now->startOfDay(); $date = $date->addDays(2 + $index % 3)) {
                $in = $date->setTime(7 + $index % 13, ($index * 7) % 60);
                $out = $in->addMinutes(45 + $index % 50);
                if ($out >= $end) {
                    break;
                }
                $rows[] = ['gym_id' => $gym->id, 'user_id' => $contract->user_id, 'checked_in_at' => $in->utc(),
                    'expires_at' => $date->endOfDay()->min($end)->utc(), 'checked_out_at' => $out->utc(),
                    'created_at' => $in->utc(), 'updated_at' => $out->utc()];
            }

            if ($today >= 16 || $end <= $now || $start >= $now->startOfDay()) {
                continue;
            }
            $in = $now->subMinutes(10 + $today * 9)->max($now->startOfDay());
            $out = $today < 8 ? null : $in->addMinutes(50)->min($now);
            $rows[] = ['gym_id' => $gym->id, 'user_id' => $contract->user_id, 'checked_in_at' => $in->utc(),
                'expires_at' => $now->endOfDay()->min($end)->utc(), 'checked_out_at' => $out?->utc(),
                'created_at' => $in->utc(), 'updated_at' => ($out ?? $in)->utc()];
            $today++;
        }
        foreach (array_chunk($rows, 100) as $batch) {
            DB::table('gym_visits')->insert($batch);
        }
    }
}
